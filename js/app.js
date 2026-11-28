// Migraine Diary BD \u2014 DOM wiring. Pure ASCII source; Bengali comes from
// js/i18n.js (stored as \uXXXX escapes). No network requests.
(function () {
  'use strict';
  var L = window.MDLogic;
  var I = window.MDI18n;
  var STORE_KEY = 'migraineDiaryBD.v1';
  var APP = 'migraine-diary-bd';

  var params = new URLSearchParams(window.location.search);
  var ASOF = params.get('asof');
  var TODAY = L.todayStr(ASOF);

  var state = { lang: 'en', attacks: [] };
  var editingId = null;
  var selectedTriggers = {};
  var idCounter = 0;

  function $(id) { return document.getElementById(id); }
  function t(key) { return I.t(state.lang, key); }
  function esc(s) { return String(s == null ? '' : s); }

  // ---------- numbers ----------
  function fmtNum(n) {
    var s = String(n);
    return state.lang === 'bn' ? I.toBnDigits(s) : s;
  }
  function fmtAvg(n) { // one decimal, e.g. 7.0
    if (n == null || !isFinite(n)) return t('stat.none');
    var s = (Math.round(n * 10) / 10).toFixed(1);
    return state.lang === 'bn' ? I.toBnDigits(s) : s;
  }
  function fmtDuration(min) {
    if (min == null || !isFinite(min)) return t('stat.none');
    var m = Math.round(min);
    if (state.lang === 'bn') {
      if (m < 60) return I.toBnDigits(m) + ' \u09ae\u09bf\u09a8\u09bf\u099f';
      var h = Math.floor(m / 60), r = m % 60;
      return r === 0 ? I.toBnDigits(h) + ' \u0998\u09a3\u09cd\u099f\u09be'
        : I.toBnDigits(h) + ' \u0998\u09a3\u09cd\u099f\u09be ' + I.toBnDigits(r) + ' \u09ae\u09bf\u09a8\u09bf\u099f';
    }
    return L.formatDurationMin(m);
  }
  function fmtDays(n) {
    if (n == null) return t('stat.none');
    return fmtNum(n) + ' ' + t('stat.days');
  }

  // ---------- persistence ----------
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || data.app !== APP || data.version !== 1) return;
      if (data.lang === 'en' || data.lang === 'bn') state.lang = data.lang;
      if (Array.isArray(data.attacks)) {
        state.attacks = data.attacks.filter(function (a) {
          return L.validateAttack(a, TODAY).length === 0 && typeof a.id === 'string' && a.id;
        });
      }
    } catch (e) { /* corrupt storage -> start empty */ }
  }
  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      app: APP, version: 1, lang: state.lang, attacks: state.attacks
    }));
  }

  // ---------- toast ----------
  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  // ---------- i18n ----------
  function applyLang() {
    document.documentElement.lang = state.lang === 'bn' ? 'bn' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
    document.title = t('app.title');
    $('lang-btn').textContent = t('lang.btn');
    renderTriggerChips();
    renderPainReadout();
    renderFilters();
    renderAll();
  }

  // ---------- tabs ----------
  document.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
      document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
      btn.classList.add('active');
      $('tab-' + btn.getAttribute('data-tab')).classList.add('active');
    });
  });

  $('lang-btn').addEventListener('click', function () {
    state.lang = state.lang === 'en' ? 'bn' : 'en';
    save();
    applyLang();
  });

  // ---------- trigger chips ----------
  function renderTriggerChips() {
    var box = $('trigger-chips');
    box.innerHTML = '';
    L.TRIGGERS.forEach(function (id) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = I.triggerName(state.lang, id);
      b.setAttribute('aria-pressed', selectedTriggers[id] ? 'true' : 'false');
      b.addEventListener('click', function () {
        selectedTriggers[id] = !selectedTriggers[id];
        b.setAttribute('aria-pressed', selectedTriggers[id] ? 'true' : 'false');
      });
      box.appendChild(b);
    });
  }

  // ---------- pain slider ----------
  function renderPainReadout() {
    var v = +$('atk-pain').value;
    var band = L.painBand(v);
    var ro = $('pain-readout');
    ro.textContent = fmtNum(v) + ' \u00b7 ' + I.bandName(state.lang, band);
    ro.className = 'pain-readout ' + band;
  }
  $('atk-pain').addEventListener('input', renderPainReadout);

  // ---------- attack rows (DOM-built; user text via textContent only) ----------
  function attackRow(a) {
    var row = document.createElement('div');
    row.className = 'attack-row';
    var chip = document.createElement('div');
    chip.className = 'pain-chip ' + L.painBand(a.pain);
    chip.textContent = fmtNum(a.pain);
    row.appendChild(chip);

    var body = document.createElement('div');
    body.className = 'attack-body';
    var head = document.createElement('div');
    head.className = 'attack-head';
    head.textContent = I.shortDate(a.date, state.lang) + ' \u00b7 ' + fmtNum(a.onsetTime) +
      ' \u00b7 ' + fmtDuration(a.durationMin) + ' \u00b7 ' + I.bandName(state.lang, L.painBand(a.pain));
    body.appendChild(head);

    var meta = document.createElement('div');
    meta.className = 'attack-meta';
    var parts = [];
    if (a.aura) parts.push(t('attack.aura.label') + ': ' + t('attack.aura.yes'));
    if ((a.triggers || []).length) {
      parts.push(t('attack.triggers.label') + ': ' +
        a.triggers.map(function (x) { return I.triggerName(state.lang, x); }).join(', '));
    }
    if (a.medication) parts.push(t('attack.med.label') + ': ' + a.medication);
    if (a.relief) parts.push(t('attack.relief.label') + ': ' + I.reliefName(state.lang, a.relief));
    meta.textContent = parts.join('  \u00b7  ');
    body.appendChild(meta);

    if (a.note) {
      var note = document.createElement('div');
      note.className = 'attack-note';
      note.textContent = a.note;
      body.appendChild(note);
    }
    row.appendChild(body);

    var actions = document.createElement('div');
    actions.className = 'attack-actions';
    var editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn small';
    editBtn.textContent = t('attack.edit');
    editBtn.setAttribute('data-edit-attack', a.id);
    editBtn.addEventListener('click', function () { startEdit(a.id); });
    var delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn small danger';
    delBtn.textContent = t('common.delete');
    delBtn.setAttribute('data-del-attack', a.id);
    delBtn.addEventListener('click', function () {
      if (window.confirm(t('attack.delete.confirm'))) {
        state.attacks = state.attacks.filter(function (x) { return x.id !== a.id; });
        save();
        renderAll();
      }
    });
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    row.appendChild(actions);
    return row;
  }

  function emptyDiv(key) {
    var d = document.createElement('div');
    d.className = 'empty';
    d.textContent = t(key);
    return d;
  }

  // ---------- dashboard ----------
  function renderDashboard() {
    var s = L.stats(state.attacks, TODAY);
    $('stat-count30').textContent = fmtNum(s.count30);
    $('stat-countMonth').textContent = fmtNum(s.countMonth);
    $('stat-avgPain').textContent = fmtAvg(s.avgPain30);
    $('stat-avgDuration').textContent = fmtDuration(s.avgDuration30);
    $('stat-sinceLast').textContent = fmtDays(s.daysSinceLast);
    $('stat-longestGap').textContent = fmtDays(s.longestGap);
    if (s.topTrigger30) {
      $('stat-topTrigger').textContent = I.triggerName(state.lang, s.topTrigger30.id);
      $('stat-topTrigger-sub').textContent = fmtNum(s.topTrigger30.count) + ' ' + t('common.times');
    } else {
      $('stat-topTrigger').textContent = t('stat.noTrigger');
      $('stat-topTrigger-sub').textContent = '';
    }
    renderDailyChart();
    renderTriggerChart();
    renderMonthlyChart();

    var recent = $('recent-list');
    recent.innerHTML = '';
    var sorted = L.filterAttacks(state.attacks, {});
    if (!sorted.length) { recent.appendChild(emptyDiv('recent.empty')); return; }
    sorted.slice(0, 5).forEach(function (a) { recent.appendChild(attackRow(a)); });
  }

  function barSvg(bars, maxVal, labelFn) {
    // bars: [{label, value, cls}] \u2014 plain SVG string; values are numbers/dates only.
    var W = 640, H = 190, padL = 34, padB = 22, padT = 8;
    var innerW = W - padL - 8, innerH = H - padT - padB;
    var bw = innerW / bars.length;
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img">';
    for (var g = 0; g <= 4; g++) {
      var gy = padT + innerH - (innerH * g / 4);
      out += '<line class="grid" x1="' + padL + '" y1="' + gy + '" x2="' + (W - 8) + '" y2="' + gy + '"/>';
      out += '<text class="axis" x="' + (padL - 6) + '" y="' + (gy + 4) + '" text-anchor="end">' +
        fmtNum(Math.round(maxVal * g / 4)) + '</text>';
    }
    bars.forEach(function (b, i) {
      var h = maxVal > 0 ? (b.value / maxVal) * innerH : 0;
      var x = padL + i * bw + 2, w = Math.max(1, bw - 4);
      var y = padT + innerH - h;
      var cls = b.cls || (h > 0 ? 'bar-moderate' : 'bar-empty');
      out += '<rect class="' + cls + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) +
        '" width="' + w.toFixed(1) + '" height="' + Math.max(h, b.value > 0 ? 2 : 0).toFixed(1) + '">';
      out += '<title>' + esc(b.title || (b.label + ': ' + b.value)) + '</title></rect>';
      if (labelFn(i, b)) {
        out += '<text class="axis" x="' + (x + w / 2).toFixed(1) + '" y="' + (H - 6) +
          '" text-anchor="middle">' + esc(labelFn(i, b)) + '</text>';
      }
    });
    return out + '</svg>';
  }

  function renderDailyChart() {
    var box = $('daily-chart');
    var days = L.dailyPain(state.attacks, TODAY, 30);
    if (!days.some(function (d) { return d.count > 0; })) {
      box.innerHTML = '';
      box.appendChild(emptyDiv('chart.daily.empty'));
      return;
    }
    var bars = days.map(function (d) {
      var cls = d.maxPain == null ? 'bar-empty'
        : 'bar-' + L.painBand(d.maxPain);
      return { label: I.shortDate(d.date, state.lang), value: d.maxPain || 0, cls: cls,
               title: I.shortDate(d.date, state.lang) + ': ' +
                 (d.count ? t('common.attacks') + ' ' + fmtNum(d.count) + ', ' +
                   t('attack.pain') + ' ' + fmtNum(d.maxPain) : t('chart.daily.empty')) };
    });
    box.innerHTML = barSvg(bars, 10, function (i, b) {
      return (i % 5 === 0 || i === bars.length - 1) ? b.label : '';
    });
  }

  function renderTriggerChart() {
    var box = $('trigger-chart');
    var counts = L.triggerCounts(L.lastNDays(state.attacks, TODAY, 30));
    if (!counts.length) {
      box.innerHTML = '';
      box.appendChild(emptyDiv('chart.trigger.empty'));
      return;
    }
    var top = counts.slice(0, 8);
    var max = top[0].count;
    var W = 640, rowH = 30, padL = 150, H = top.length * rowH + 10;
    var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img">';
    top.forEach(function (c, i) {
      var y = 6 + i * rowH;
      var w = (c.count / max) * (W - padL - 40);
      out += '<text class="axis" x="' + (padL - 8) + '" y="' + (y + 15) + '" text-anchor="end">' +
        esc(I.triggerName(state.lang, c.id)) + '</text>';
      out += '<rect class="bar-moderate" x="' + padL + '" y="' + y + '" width="' + Math.max(w, 2) +
        '" height="18" rx="3"><title>' + esc(I.triggerName(state.lang, c.id) + ': ' + c.count) + '</title></rect>';
      out += '<text class="axis" x="' + (padL + w + 6) + '" y="' + (y + 15) + '">' + fmtNum(c.count) + '</text>';
    });
    box.innerHTML = out + '</svg>';
  }

  function renderMonthlyChart() {
    var box = $('monthly-chart');
    var months = L.monthlyCounts(state.attacks, TODAY, 6);
    if (!months.some(function (m) { return m.count > 0; })) {
      box.innerHTML = '';
      box.appendChild(emptyDiv('chart.monthly.empty'));
      return;
    }
    var max = Math.max.apply(null, months.map(function (m) { return m.count; }));
    var bars = months.map(function (m) {
      return { label: I.monthLabel(m.month, state.lang), value: m.count,
               title: I.monthLabel(m.month, state.lang) + ': ' + fmtNum(m.count) + ' ' + t('common.attacks') };
    });
    box.innerHTML = barSvg(bars, Math.max(max, 1), function (i, b) { return b.label; });
  }

  // ---------- filters + list ----------
  function currentFilters() {
    return {
      month: $('flt-month').value || '',
      minPain: +$('flt-pain').value || 0,
      trigger: $('flt-trigger').value || '',
      query: $('flt-search').value || ''
    };
  }

  function renderFilters() {
    var monthSel = $('flt-month');
    var prevMonth = monthSel.value;
    monthSel.innerHTML = '';
    var optAll = document.createElement('option');
    optAll.value = '';
    optAll.textContent = t('attack.filter.month');
    monthSel.appendChild(optAll);
    var months = {};
    state.attacks.forEach(function (a) { months[a.date.slice(0, 7)] = true; });
    Object.keys(months).sort().reverse().forEach(function (m) {
      var o = document.createElement('option');
      o.value = m;
      o.textContent = I.monthLabel(m, state.lang);
      monthSel.appendChild(o);
    });
    if (prevMonth && months[prevMonth]) monthSel.value = prevMonth;

    var painSel = $('flt-pain');
    var prevPain = painSel.value;
    painSel.innerHTML = '';
    [[0, t('attack.filter.pain')], [4, t('attack.filter.painMin') + fmtNum(4)],
     [7, t('attack.filter.painMin') + fmtNum(7)]].forEach(function (pair) {
      var o = document.createElement('option');
      o.value = String(pair[0]);
      o.textContent = pair[1];
      painSel.appendChild(o);
    });
    painSel.value = prevPain || '0';

    var trigSel = $('flt-trigger');
    var prevTrig = trigSel.value;
    trigSel.innerHTML = '';
    var oAny = document.createElement('option');
    oAny.value = '';
    oAny.textContent = t('attack.filter.trigger');
    trigSel.appendChild(oAny);
    L.TRIGGERS.forEach(function (id) {
      var o = document.createElement('option');
      o.value = id;
      o.textContent = I.triggerName(state.lang, id);
      trigSel.appendChild(o);
    });
    if (prevTrig) trigSel.value = prevTrig;
  }

  function renderList() {
    var box = $('attack-list');
    box.innerHTML = '';
    var rows = L.filterAttacks(state.attacks, currentFilters());
    if (!rows.length) { box.appendChild(emptyDiv('attack.list.empty')); return; }
    rows.forEach(function (a) { box.appendChild(attackRow(a)); });
  }

  ['flt-search', 'flt-month', 'flt-pain', 'flt-trigger'].forEach(function (id) {
    $(id).addEventListener('input', renderList);
    $(id).addEventListener('change', renderList);
  });

  // ---------- form ----------
  function readForm() {
    var triggers = L.TRIGGERS.filter(function (id) { return selectedTriggers[id]; });
    var auraEl = document.querySelector('input[name="atk-aura"]:checked');
    return {
      id: editingId || ('a-' + Date.now().toString(36) + '-' + (++idCounter)),
      date: $('atk-date').value,
      onsetTime: $('atk-time').value,
      durationMin: $('atk-duration').value === '' ? NaN : +$('atk-duration').value,
      pain: +$('atk-pain').value,
      aura: auraEl ? auraEl.value === 'yes' : false,
      triggers: triggers,
      medication: $('atk-med').value.trim(),
      relief: $('atk-relief').value,
      note: $('atk-note').value.trim()
    };
  }

  function showErrors(errs) {
    var box = $('attack-error');
    box.innerHTML = '';
    if (!errs.length) return;
    var ul = document.createElement('ul');
    errs.forEach(function (e) {
      var li = document.createElement('li');
      li.textContent = I.errText(state.lang, e);
      ul.appendChild(li);
    });
    box.appendChild(ul);
  }

  function resetForm() {
    editingId = null;
    $('attack-form').reset();
    $('atk-date').value = TODAY;
    $('atk-pain').value = '5';
    selectedTriggers = {};
    $('form-title').textContent = t('attack.form.title');
    $('attack-submit').textContent = t('attack.save');
    $('attack-cancel').hidden = true;
    $('attack-error').innerHTML = '';
    renderTriggerChips();
    renderPainReadout();
  }

  function startEdit(id) {
    var a = null;
    state.attacks.forEach(function (x) { if (x.id === id) a = x; });
    if (!a) return;
    editingId = id;
    $('atk-date').value = a.date;
    $('atk-time').value = a.onsetTime;
    $('atk-duration').value = String(a.durationMin);
    $('atk-pain').value = String(a.pain);
    document.querySelector('input[name="atk-aura"][value="' + (a.aura ? 'yes' : 'no') + '"]').checked = true;
    selectedTriggers = {};
    (a.triggers || []).forEach(function (x) { selectedTriggers[x] = true; });
    $('atk-med').value = a.medication || '';
    $('atk-relief').value = a.relief || '';
    $('atk-note').value = a.note || '';
    $('form-title').textContent = t('attack.form.editTitle');
    $('attack-submit').textContent = t('attack.update');
    $('attack-cancel').hidden = false;
    $('attack-error').innerHTML = '';
    renderTriggerChips();
    renderPainReadout();
    document.querySelector('[data-tab="attacks"]').click();
    $('attack-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('attack-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var a = readForm();
    var errs = L.validateAttack(a, TODAY);
    showErrors(errs);
    if (errs.length) return;
    if (editingId) {
      state.attacks = state.attacks.map(function (x) { return x.id === editingId ? a : x; });
    } else {
      state.attacks.push(a);
    }
    save();
    resetForm();
    renderAll();
    toast(t('attack.save') + ' \u2713');
  });
  $('attack-cancel').addEventListener('click', resetForm);

  // ---------- data tab ----------
  function renderData() {
    $('data-count').textContent = fmtNum(state.attacks.length);
  }

  $('export-btn').addEventListener('click', function () {
    var payload = { app: APP, version: 1, lang: state.lang, attacks: state.attacks };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'migraine-diary-bd.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
    toast(t('data.exported'));
  });

  $('import-file').addEventListener('change', function (ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      var ok = false;
      try {
        var data = JSON.parse(reader.result);
        if (L.validateImport(data, TODAY).length === 0) {
          state.attacks = data.attacks;
          if (data.lang === 'en' || data.lang === 'bn') state.lang = data.lang;
          save();
          applyLang();
          toast(t('data.imported'));
          ok = true;
        }
      } catch (e) { /* fall through */ }
      if (!ok) toast(t('data.import.bad'));
      ev.target.value = '';
    };
    reader.readAsText(f);
  });

  $('erase-btn').addEventListener('click', function () {
    var ans = window.prompt(t('data.erase.prompt'));
    if (ans === null) { toast(t('data.erase.cancelled')); return; }
    if (ans === 'DELETE') {
      state.attacks = [];
      save();
      renderAll();
      toast(t('data.erased'));
    } else {
      toast(t('data.erase.cancelled'));
    }
  });

  // ---------- render all ----------
  function renderAll() {
    renderDashboard();
    renderFilters();
    renderList();
    renderData();
  }

  // ---------- init ----------
  load();
  $('atk-date').value = TODAY;
  applyLang();
})();
