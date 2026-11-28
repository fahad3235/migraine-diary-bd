// Headless-Chrome smoke test for Migraine Diary BD.
// Drives the Playwright-cached headless_shell over CDP with Node's built-in
// WebSocket (no npm deps). Run from the project root:
//   node tests/smoke.mjs [1280|390]
// Uses ?asof=2026-11-28 so "today" is deterministic. Exits 0 only if all pass.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell');
const PORT = 9238;
const WIDTH = parseInt(process.argv[2] || '1280', 10);
const HEIGHT = WIDTH <= 480 ? 844 : 800;
const URL = 'file://' + path.join(ROOT, 'index.html') + '?asof=2026-11-28';

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 15000, label = 'condition') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await fn()) return true; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('timeout waiting for ' + label);
}

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  '--remote-debugging-port=' + PORT,
  '--window-size=' + WIDTH + ',' + HEIGHT,
  'about:blank',
], { stdio: 'ignore' });

let ws;
let dialogText = 'DELETE';
try {
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      targets = await res.json();
      break;
    } catch { await sleep(250); }
  }
  if (!targets) throw new Error('DevTools endpoint never came up');

  const pageTarget = targets.find((t) => t.type === 'page');
  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  const failedReqs = [];
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (msg.method === 'Network.loadingFailed') {
      failedReqs.push(msg.params.errorText);
    }
    if (msg.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: true, promptText: dialogText });
    }
  };
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const setVal = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("input", { bubbles: true }))`);
  };
  const setSel = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("change", { bubbles: true }))`);
  };
  const clickTab = async (tab) => {
    await evalJs(`document.querySelector('[data-tab="${tab}"]').click()`);
    await sleep(300);
  };
  const getStore = () => evalJs('JSON.parse(localStorage.getItem("migraineDiaryBD.v1") || "{}")');
  const clickChip = async (idx) => {
    await evalJs(`document.querySelectorAll("#trigger-chips .chip")[${idx}].click()`);
    await sleep(100);
  };
  const setPain = async (v) => {
    await evalJs(`document.getElementById("atk-pain").value = ${v}`);
    await evalJs('document.getElementById("atk-pain").dispatchEvent(new Event("input", { bubbles: true }))');
    await sleep(100);
  };
  const submitForm = async () => {
    await evalJs('document.querySelector("#attack-form button[type=submit]").click()');
    await sleep(400);
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH <= 480 });
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'page load');
  await sleep(500);
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload');
  await sleep(500);

  console.log(`smoke @ ${WIDTH}x${HEIGHT}: ${URL}`);
  check('page title', (await evalJs('document.title')).includes('Migraine Diary BD'));
  check('app heading rendered', (await evalJs('document.querySelector("h1").textContent')).includes('Migraine Diary BD'));
  check('tagline EN', (await evalJs('document.querySelector(".tagline").textContent')).includes('migraine'));
  check('3 tabs', (await evalJs('document.querySelectorAll(".tab-btn").length')) === 3);
  check('7 stats', (await evalJs('document.querySelectorAll(".stat").length')) === 7);
  check('count30 stat 0', (await evalJs('document.getElementById("stat-count30").textContent')) === '0');
  check('avgPain stat dash', (await evalJs('document.getElementById("stat-avgPain").textContent')) === '—');
  check('recent empty state', (await evalJs('document.getElementById("recent-list").textContent')).includes('No attacks logged yet'));
  check('daily chart empty state', (await evalJs('document.getElementById("daily-chart").textContent')).includes('No attacks in the last 30 days'));
  check('trigger chart empty state', (await evalJs('document.getElementById("trigger-chart").textContent')).includes('No triggers logged'));
  check('monthly chart empty state', (await evalJs('document.getElementById("monthly-chart").textContent')).includes('No attacks logged yet'));
  check('12 trigger chips', (await evalJs('document.querySelectorAll("#trigger-chips .chip").length')) === 12);
  check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests on load', failedReqs.length === 0, failedReqs.join(' | '));

  // ---- Form validation ----
  await clickTab('attacks');
  check('attacks empty state', (await evalJs('document.getElementById("attack-list").textContent')).includes('No attacks match'));
  await setVal('atk-date', '2026-11-29');
  await setVal('atk-time', '10:00');
  await setVal('atk-duration', '60');
  await setPain(5);
  await submitForm();
  check('future date shows error', (await evalJs('document.getElementById("attack-error").textContent')).includes('future'));
  check('no attack stored after failed add', ((await getStore()).attacks || []).length === 0);
  await setVal('atk-date', '2026-11-28');
  await setVal('atk-duration', '0');
  await submitForm();
  check('duration 0 shows error', (await evalJs('document.getElementById("attack-error").textContent')).includes('4320'));
  check('still no attack stored', ((await getStore()).attacks || []).length === 0);

  // ---- Add 4 attacks (hand-verified data set) ----
  // a1: 2026-11-28, 14:30, 240 min, pain 8, aura yes, stress + sleep-loss, Paracetamol, partial
  await setVal('atk-date', '2026-11-28');
  await setVal('atk-time', '14:30');
  await setVal('atk-duration', '240');
  await setPain(8);
  check('pain readout 8 Severe', (await evalJs('document.getElementById("pain-readout").textContent')).includes('Severe'));
  await evalJs('document.querySelector(\'input[name="atk-aura"][value="yes"]\').click()');
  await clickChip(0); // stress
  await clickChip(1); // sleep-loss
  await setVal('atk-med', 'Paracetamol');
  await setSel('atk-relief', 'partial');
  await setVal('atk-note', 'After a long meeting, skipped lunch');
  await submitForm();
  check('attack 1 appears in list', (await evalJs('document.getElementById("attack-list").textContent')).includes('28 Nov'));
  check('attack 1 pain 8 shown', (await evalJs('document.querySelector("#attack-list .pain-chip").textContent')) === '8');
  check('attack 1 note shown', (await evalJs('document.getElementById("attack-list").textContent')).includes('long meeting'));
  check('attack 1 stored with triggers', (await getStore()).attacks[0].triggers.join(',') === 'stress,sleep-loss');

  // a2: 2026-11-26, 09:00, 120 min, pain 6, dehydration
  await setVal('atk-date', '2026-11-26');
  await setVal('atk-time', '09:00');
  await setVal('atk-duration', '120');
  await setPain(6);
  await clickChip(2); // dehydration
  await submitForm();
  check('2 attacks stored', (await getStore()).attacks.length === 2);

  // a3: 2026-11-20, 18:15, 480 min, pain 9, stress + bright-light
  await setVal('atk-date', '2026-11-20');
  await setVal('atk-time', '18:15');
  await setVal('atk-duration', '480');
  await setPain(9);
  await clickChip(0); // stress
  await clickChip(4); // bright-light
  await submitForm();
  check('3 attacks stored', (await getStore()).attacks.length === 3);

  // a4: 2026-11-10, 11:00, 90 min, pain 5, heat
  await setVal('atk-date', '2026-11-10');
  await setVal('atk-time', '11:00');
  await setVal('atk-duration', '90');
  await setPain(5);
  await clickChip(3); // heat
  await submitForm();
  check('4 attacks stored', (await getStore()).attacks.length === 4);

  // ---- Dashboard math (hand-verified: avg pain 7.0, avg dur 232.5 -> 3 h 53 min) ----
  await clickTab('dashboard');
  check('dashboard count30 4', (await evalJs('document.getElementById("stat-count30").textContent')) === '4');
  check('dashboard countMonth 4', (await evalJs('document.getElementById("stat-countMonth").textContent')) === '4');
  check('dashboard avgPain 7.0', (await evalJs('document.getElementById("stat-avgPain").textContent')) === '7.0');
  check('dashboard avgDuration 3 h 53 min', (await evalJs('document.getElementById("stat-avgDuration").textContent')) === '3 h 53 min');
  check('dashboard daysSinceLast 0 days', (await evalJs('document.getElementById("stat-sinceLast").textContent')) === '0 days');
  check('dashboard longestGap 9 days', (await evalJs('document.getElementById("stat-longestGap").textContent')) === '9 days');
  check('dashboard topTrigger Stress', (await evalJs('document.getElementById("stat-topTrigger").textContent')) === 'Stress');
  check('dashboard topTrigger sub 2 times', (await evalJs('document.getElementById("stat-topTrigger-sub").textContent')) === '2 times');
  check('daily chart has 4 non-zero bars', (await evalJs('[...document.querySelectorAll("#daily-chart svg rect")].filter(r => parseFloat(r.getAttribute("height")) > 0).length')) === 4);
  check('daily chart has 30 bars', (await evalJs('document.querySelectorAll("#daily-chart svg rect").length')) === 30);
  check('trigger chart shows Stress', (await evalJs('document.getElementById("trigger-chart").textContent')).includes('Stress'));
  check('monthly chart has 1 non-zero bar', (await evalJs('[...document.querySelectorAll("#monthly-chart svg rect")].filter(r => parseFloat(r.getAttribute("height")) > 0).length')) === 1);
  check('recent list shows 28 Nov attack', (await evalJs('document.getElementById("recent-list").textContent')).includes('28 Nov'));

  // ---- Filters ----
  await clickTab('attacks');
  await setSel('flt-month', '2026-11');
  await sleep(300);
  check('month filter Nov -> 4 rows', (await evalJs('document.querySelectorAll("#attack-list .attack-row").length')) === 4);
  check('month filter lists only Nov 2026 (all attacks are Nov)', (await evalJs('document.querySelectorAll("#flt-month option").length')) === 2);
  check('month filter Nov option label', (await evalJs('document.querySelector("#flt-month option[value=\\"2026-11\\"]").textContent')) === 'Nov 2026');
  await setSel('flt-month', '');
  await setSel('flt-pain', '7');
  await sleep(300);
  check('pain filter >=7 -> 2 rows', (await evalJs('document.querySelectorAll("#attack-list .attack-row").length')) === 2);
  await setSel('flt-pain', '0');
  await setSel('flt-trigger', 'stress');
  await sleep(300);
  check('trigger filter stress -> 2 rows', (await evalJs('document.querySelectorAll("#attack-list .attack-row").length')) === 2);
  await setSel('flt-trigger', '');
  await setVal('flt-search', 'paracetamol');
  await sleep(300);
  check('search paracetamol -> 1 row', (await evalJs('document.querySelectorAll("#attack-list .attack-row").length')) === 1);
  await setVal('flt-search', 'zzz');
  await sleep(300);
  check('search zzz -> empty', (await evalJs('document.getElementById("attack-list").textContent')).includes('No attacks match'));
  await setVal('flt-search', '');

  // ---- XSS: note with markup must render inert ----
  await setVal('atk-date', '2026-11-28');
  await setVal('atk-time', '20:00');
  await setVal('atk-duration', '30');
  await setPain(3);
  await setVal('atk-note', '<img src=x onerror=alert(1)>');
  await submitForm();
  check('XSS note stored (5 attacks)', (await getStore()).attacks.length === 5);
  check('XSS note renders 0 img elements', (await evalJs('document.querySelectorAll("#attack-list img").length')) === 0);
  check('XSS note text visible as text', (await evalJs('document.getElementById("attack-list").textContent')).includes('<img src=x'));

  // ---- Edit: newest attack (Nov 28, pain 3) -> pain 4; avg pain becomes (8+6+9+5+4)/5 = 6.4 ----
  await evalJs('document.querySelector("[data-edit-attack]").click()');
  await sleep(400);
  check('edit mode title', (await evalJs('document.getElementById("form-title").textContent')).includes('Edit attack'));
  await setPain(4);
  await submitForm();
  check('edit saved, still 5 attacks', (await getStore()).attacks.length === 5);
  await clickTab('dashboard');
  check('dashboard avgPain 6.4 after edit', (await evalJs('document.getElementById("stat-avgPain").textContent')) === '6.4');

  // ---- Delete (confirm auto-accepted) ----
  await clickTab('attacks');
  await evalJs('document.querySelector("[data-del-attack]").click()');
  await sleep(400);
  check('attack deleted, 4 remain', (await getStore()).attacks.length === 4);
  await clickTab('dashboard');
  check('dashboard count30 4 after delete', (await evalJs('document.getElementById("stat-count30").textContent')) === '4');

  // ---- Export / import ----
  await clickTab('data');
  check('data count shows 4', (await evalJs('document.getElementById("data-count").textContent')) === '4');
  await evalJs('document.getElementById("export-btn").click()');
  await sleep(300);
  check('export toast shown', (await evalJs('document.getElementById("toast").textContent')).includes('exported'));
  await evalJs(`(() => {
    const f = new File([JSON.stringify({ app: 'wrong' })], 'bad.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('import-file');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('bad import rejected, attacks kept', (await getStore()).attacks.length === 4);
  await evalJs(`(() => {
    const payload = { app: 'migraine-diary-bd', version: 1, lang: 'en',
      attacks: [{ id: 'imp1', date: '2026-11-28', onsetTime: '10:00', durationMin: 180, pain: 7, aura: false, triggers: ['heat'], medication: '', relief: '', note: 'Imported attack' }] };
    const f = new File([JSON.stringify(payload)], 'good.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('import-file');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('good import replaces attacks', (await getStore()).attacks.length === 1 && (await getStore()).attacks[0].note === 'Imported attack');

  // ---- Reload persistence ----
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 2');
  await sleep(500);
  check('imported attack survives reload', (await getStore()).attacks[0].note === 'Imported attack');
  await clickTab('attacks');
  check('imported attack card after reload', (await evalJs('document.getElementById("attack-list").textContent')).includes('Imported attack'));

  // ---- Language toggle (expected strings read from the page's own i18n) ----
  await evalJs('document.getElementById("lang-btn").click()');
  await sleep(400);
  check('BN tagline after toggle', (await evalJs('document.querySelector(".tagline").textContent')) === (await evalJs('MDI18n.t("bn", "app.tagline")')));
  check('BN tab label', (await evalJs('document.querySelector(\'[data-tab="attacks"]\').textContent')) === (await evalJs('MDI18n.t("bn", "tab.attacks")')));
  check('BN count30 uses Bengali digits', (await evalJs('document.getElementById("stat-count30").textContent')) === (await evalJs('MDI18n.toBnDigits("1")')));
  check('BN top trigger name', (await evalJs('document.getElementById("stat-topTrigger").textContent')) === (await evalJs('MDI18n.triggerName("bn", "heat")')));
  check('language persisted', (await getStore()).lang === 'bn');
  await evalJs('document.getElementById("lang-btn").click()');
  await sleep(400);
  check('back to EN tagline', (await evalJs('document.querySelector(".tagline").textContent')).includes('migraine'));

  // ---- Erase (window.prompt via CDP dialog handler) ----
  await clickTab('data');
  dialogText = 'nope';
  await evalJs('document.getElementById("erase-btn").click()');
  await sleep(400);
  check('wrong erase word keeps data', (await getStore()).attacks.length === 1);
  dialogText = 'DELETE';
  await evalJs('document.getElementById("erase-btn").click()');
  await sleep(400);
  check('DELETE erases attacks', (await getStore()).attacks.length === 0);

  // ---- Layout / errors ----
  const overflow = await evalJs('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  check('no horizontal overflow', overflow === 0, 'overflow=' + overflow);
  check('no console errors during whole run', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests during whole run', failedReqs.length === 0, failedReqs.join(' | '));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ROOT, 'tests', `smoke-${WIDTH}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log(`screenshot saved: tests/smoke-${WIDTH}.png`);
} catch (e) {
  console.log('  FAIL smoke harness error :: ' + (e && e.message ? e.message : e));
  fail++;
} finally {
  try { if (ws) ws.close(); } catch { /* ignore */ }
  chrome.kill();
}

console.log(`\nsmoke @ ${WIDTH}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
