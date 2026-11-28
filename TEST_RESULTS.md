# Test results — Migraine Diary BD (factory run #473, 2026-11-28 15:00 slot)

## Unit tests (Node, no deps)
- Command: `node tests/test.js`
- Result: **139 passed, 0 failed**
- Coverage: date/time validation (incl. leap years, 24:00/9:30/14:60 rejections),
  pain bands 1-3/4-6/7-10, duration formatting (45 min / 1 h / 1 h 30 min /
  72 h), attack validation (future date, pre-2000, bad time, duration 0/4321/
  4320/1/90.5, pain 0/11/7.5, aura non-boolean, unknown/duplicate trigger,
  all-12-triggers, medication 60/61 chars, relief values, note 300/301 chars),
  stats on a hand-verified 5-attack set (count30 4, countMonth 4, avg pain 7.0,
  avg duration 232.5, days since last 0, longest gap 25 days Oct 15 -> Nov 10,
  top trigger Stress x2), empty/single-attack stats, gap-beats-current-run
  (18 vs 8), daily pain chart data (30 entries, same-day max/count), trigger
  counts incl. deterministic tie-break, monthly counts (6 months), filters
  (month / minPain / trigger / query, case-insensitive, combined), import
  validation (wrong app/version, non-array, future attack, duplicate ids,
  missing id, empty array ok), i18n (EN/BN titles, Bengali digits, short dates,
  month labels, trigger/band/relief names, error-text mapping, fallback).
- Repairs during testing: 3 test-expectation fixes, 0 app-logic bugs at unit
  level — longest-gap expectation corrected to 25 (Oct 15 attack in the set),
  trigger distinct count 5 not 6, medication defaulted to '' on 4 of 5 test
  attacks so the paracetamol search test matches exactly 1.

## Headless-Chrome smoke tests (raw CDP, headless_shell-1187, file://)
- Commands: `node tests/smoke.mjs 1280` and `node tests/smoke.mjs 390`
  (both with `?asof=2026-11-28`)
- Result: **72 passed, 0 failed at 1280x800; 72 passed, 0 failed at 390x844**
- 0 console errors, 0 failed requests, 0 network requests on either run.
- Hand-verified in the browser: future-date and duration-0 submissions show
  inline errors and store nothing; 4 attacks added (28 Nov pain 8 / 240 min
  stress+sleep-loss + Paracetamol + partial relief, 26 Nov pain 6 / 120 min
  dehydration, 20 Nov pain 9 / 480 min stress+bright-light, 10 Nov pain 5 /
  90 min heat) -> dashboard count30 4, countMonth 4, avg pain 7.0, avg
  duration "3 h 53 min", days since last "0 days", longest gap "9 days",
  top trigger Stress "2 times"; daily chart 30 bars / 4 non-zero; monthly
  chart 1 non-zero bar; trigger chart shows Stress; month/pain/trigger/search
  filters narrow correctly (pain >=7 -> 2 rows, stress -> 2, paracetamol
  -> 1, zzz -> empty); XSS note `<img src=x onerror=alert(1)>` renders as
  text (0 img elements); edit pain 8 -> 4 makes avg pain 6.4; delete leaves 4
  (dashboard count30 4); export toast; bad import rejected (4 kept); good
  import replaces with 1 attack ("Imported attack"); reload persistence;
  BN toggle -> Bengali tagline/tab/count digit (via page's own MDI18n) and
  top trigger "heat" in Bengali, lang persisted, back to EN; erase "nope"
  keeps data, "DELETE" erases all; no horizontal overflow at either size.
- Screenshots: `tests/smoke-1280.png`, `tests/smoke-390.png` (visually
  verified: clean layout, Bengali lang button renders, Data tab + erase toast
  visible in final state).
- Repairs during testing: 1 real app bug — month-filter options were built
  only at load, so months of newly added attacks never appeared (fix:
  renderFilters() now runs on every renderAll()); 1 test-side fix — the
  October month-filter check assumed a 2026-10 option exists, but all test
  attacks are November (replaced with an option-count/label check).

## Tooling incidents
- An in-place ASCII-escaping script crashed on a UnicodeEncodeError and
  truncated `index.html` to 0 bytes; the file was rewritten from scratch in
  pure ASCII and re-verified (all sources pure ASCII afterwards, `grep -P
  '[^\x00-\x7F]'` clean on index.html, css, js/logic.js, js/i18n.js,
  js/app.js; tests/test.js keeps Bengali literals for expected-value checks
  and is pushed via ensure_ascii JSON like prior runs).
- One smoke-run regression (41/72) was caused by the same stale-filter bug
  above, not by the test change; fixed by the app repair and re-run green.
