// Migraine Diary BD - pure logic (no DOM). UMD-style export so Node unit
// tests can require() it and the browser can use the global `MDLogic`.
'use strict';
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MDLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  // ---------- dates ----------
  function isValidDateStr(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function parseUTC(s) { // "YYYY-MM-DD" -> Date at UTC midnight
    return new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)));
  }

  function toISODate(dt) { // Date -> "YYYY-MM-DD" (UTC fields)
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return dt.getUTCFullYear() + '-' + p(dt.getUTCMonth() + 1) + '-' + p(dt.getUTCDate());
  }

  function addDays(s, n) {
    var dt = parseUTC(s);
    dt.setUTCDate(dt.getUTCDate() + n);
    return toISODate(dt);
  }

  function daysBetween(a, b) { // b - a in whole days
    return Math.round((parseUTC(b) - parseUTC(a)) / 86400000);
  }

  function todayStr(asof) {
    if (asof && isValidDateStr(asof)) return asof;
    var now = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate());
  }

  // "14:30" -> true; "24:00", "9:30", "14:60" -> false
  function isValidTimeStr(s) {
    if (typeof s !== 'string' || !/^\d{2}:\d{2}$/.test(s)) return false;
    var h = +s.slice(0, 2), m = +s.slice(3, 5);
    return h >= 0 && h <= 23 && m >= 0 && m <= 59;
  }

  // ---------- triggers ----------
  var TRIGGERS = [
    'stress', 'sleep-loss', 'dehydration', 'heat', 'bright-light',
    'loud-noise', 'missed-meal', 'hormonal', 'screen-time',
    'weather-change', 'strong-smell', 'other'
  ];
  var RELIEFS = ['none', 'partial', 'full'];

  // ---------- pain ----------
  // 1-3 mild, 4-6 moderate, 7-10 severe
  function painBand(pain) {
    if (!(pain >= 1 && pain <= 10)) return null;
    if (pain <= 3) return 'mild';
    if (pain <= 6) return 'moderate';
    return 'severe';
  }

  // ---------- formatting ----------
  // 90 -> "1 h 30 min"; 45 -> "45 min"; 60 -> "1 h"; 1440 -> "24 h"
  function formatDurationMin(min) {
    if (min == null || !isFinite(min)) return '-';
    var m = Math.round(min);
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return r === 0 ? h + ' h' : h + ' h ' + r + ' min';
  }

  function roundHalfAway(n) { // JS Math.round rounds -62.5 to -62; avoid that class of bug
    return n >= 0 ? Math.round(n) : -Math.round(-n);
  }

  function avg(nums) {
    if (!nums.length) return null;
    var s = 0;
    for (var i = 0; i < nums.length; i++) s += nums[i];
    return s / nums.length;
  }

  // ---------- attack validation ----------
  // attack: { id, date, onsetTime, durationMin, pain, aura, triggers, medication, relief, note }
  // Returns array of error codes (empty = valid).
  function validateAttack(a, today) {
    var errs = [];
    if (!a || typeof a !== 'object') return ['attack.invalid'];
    if (!isValidDateStr(a.date)) errs.push('attack.date.invalid');
    else {
      if (a.date > today) errs.push('attack.date.future');
      if (a.date < '2000-01-01') errs.push('attack.date.tooOld');
    }
    if (!isValidTimeStr(a.onsetTime)) errs.push('attack.time.invalid');
    if (typeof a.durationMin !== 'number' || !isFinite(a.durationMin) ||
        Math.floor(a.durationMin) !== a.durationMin || a.durationMin < 1 || a.durationMin > 4320) {
      errs.push('attack.duration.range');
    }
    if (typeof a.pain !== 'number' || !isFinite(a.pain) ||
        Math.floor(a.pain) !== a.pain || a.pain < 1 || a.pain > 10) {
      errs.push('attack.pain.range');
    }
    if (typeof a.aura !== 'boolean') errs.push('attack.aura.invalid');
    if (!Array.isArray(a.triggers)) errs.push('attack.triggers.invalid');
    else {
      var seen = {};
      for (var i = 0; i < a.triggers.length; i++) {
        var t = a.triggers[i];
        if (TRIGGERS.indexOf(t) < 0 || seen[t]) { errs.push('attack.triggers.invalid'); break; }
        seen[t] = true;
      }
    }
    if (typeof a.medication !== 'string' || a.medication.length > 60) errs.push('attack.medication.long');
    if (RELIEFS.indexOf(a.relief) < 0 && a.relief !== '') errs.push('attack.relief.invalid');
    if (typeof a.note !== 'string' || a.note.length > 300) errs.push('attack.note.long');
    return errs;
  }

  function blankAttack() {
    return { id: '', date: '', onsetTime: '', durationMin: '', pain: '', aura: false,
             triggers: [], medication: '', relief: '', note: '' };
  }

  // ---------- windows / stats ----------
  function inWindow(a, start, end) { // inclusive, ISO date strings
    return a.date >= start && a.date <= end;
  }

  function lastNDays(attacks, today, n) {
    var start = addDays(today, -(n - 1));
    return attacks.filter(function (a) { return inWindow(a, start, today); });
  }

  function thisMonth(attacks, today) {
    var prefix = today.slice(0, 7);
    return attacks.filter(function (a) { return a.date.slice(0, 7) === prefix; });
  }

  // Longest pain-free stretch (whole days with no attack): the largest gap
  // between two consecutive attack dates, or the run from the last attack to
  // today - whichever is longer. 0 attacks -> null.
  function longestPainFreeGap(attacks, today) {
    if (!attacks.length) return null;
    var dates = attacks.map(function (a) { return a.date; }).sort();
    var best = daysBetween(dates[dates.length - 1], today);
    for (var i = 1; i < dates.length; i++) {
      var gap = daysBetween(dates[i - 1], dates[i]) - 1;
      if (gap > best) best = gap;
    }
    return best;
  }

  function daysSinceLast(attacks, today) {
    if (!attacks.length) return null;
    var latest = attacks.map(function (a) { return a.date; }).sort().pop();
    return daysBetween(latest, today);
  }

  function topTrigger(attacks) {
    var counts = triggerCounts(attacks);
    return counts.length ? counts[0] : null;
  }

  function stats(attacks, today) {
    var w30 = lastNDays(attacks, today, 30);
    var month = thisMonth(attacks, today);
    return {
      total: attacks.length,
      count30: w30.length,
      countMonth: month.length,
      avgPain30: avg(w30.map(function (a) { return a.pain; })),
      avgDuration30: avg(w30.map(function (a) { return a.durationMin; })),
      daysSinceLast: daysSinceLast(attacks, today),
      longestGap: longestPainFreeGap(attacks, today),
      topTrigger30: topTrigger(w30)
    };
  }

  // ---------- charts ----------
  // Last `days` days ending today: [{ date, maxPain (null if none), count }]
  function dailyPain(attacks, today, days) {
    var out = [];
    for (var i = days - 1; i >= 0; i--) {
      var d = addDays(today, -i);
      var day = attacks.filter(function (a) { return a.date === d; });
      var max = null;
      for (var j = 0; j < day.length; j++) if (max === null || day[j].pain > max) max = day[j].pain;
      out.push({ date: d, maxPain: max, count: day.length });
    }
    return out;
  }

  // [{ id, count }] sorted by count desc, then id asc (deterministic ties)
  function triggerCounts(attacks) {
    var map = {};
    attacks.forEach(function (a) {
      (a.triggers || []).forEach(function (t) { map[t] = (map[t] || 0) + 1; });
    });
    return Object.keys(map).map(function (k) { return { id: k, count: map[k] }; })
      .sort(function (x, y) { return y.count - x.count || (x.id < y.id ? -1 : 1); });
  }

  // Last `months` calendar months ending in today's month: [{ month: 'YYYY-MM', count }]
  function monthlyCounts(attacks, today, months) {
    var out = [];
    var y = +today.slice(0, 4), m = +today.slice(5, 7);
    for (var i = months - 1; i >= 0; i--) {
      var mm = m - i;
      var yy = y;
      while (mm < 1) { mm += 12; yy--; }
      var key = yy + '-' + (mm < 10 ? '0' : '') + mm;
      var count = attacks.filter(function (a) { return a.date.slice(0, 7) === key; }).length;
      out.push({ month: key, count: count });
    }
    return out;
  }

  // ---------- filtering ----------
  // opts: { month: 'YYYY-MM'|'', minPain: 0, trigger: '' , query: '' }
  function filterAttacks(attacks, opts) {
    var o = opts || {};
    var q = (o.query || '').trim().toLowerCase();
    return attacks.filter(function (a) {
      if (o.month && a.date.slice(0, 7) !== o.month) return false;
      if (o.minPain && a.pain < o.minPain) return false;
      if (o.trigger && (a.triggers || []).indexOf(o.trigger) < 0) return false;
      if (q) {
        var hay = ((a.note || '') + ' ' + (a.medication || '')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).sort(function (x, y) {
      if (x.date !== y.date) return x.date < y.date ? 1 : -1; // newest first
      return (x.onsetTime || '') < (y.onsetTime || '') ? 1 : -1;
    });
  }

  // ---------- import validation ----------
  function validateImport(data, today) {
    var errs = [];
    if (!data || typeof data !== 'object') return ['import.invalid'];
    if (data.app !== 'migraine-diary-bd') errs.push('import.app');
    if (data.version !== 1) errs.push('import.version');
    if (!Array.isArray(data.attacks)) { errs.push('import.attacks'); return errs; }
    if (data.attacks.length > 5000) errs.push('import.tooMany');
    var ids = {};
    data.attacks.forEach(function (a, i) {
      if (!a || typeof a !== 'object') { errs.push('import.attack.' + i); return; }
      if (typeof a.id !== 'string' || !a.id) errs.push('import.attack.' + i + '.id');
      else if (ids[a.id]) errs.push('import.attack.' + i + '.dupId');
      else ids[a.id] = true;
      var sub = validateAttack(a, today || todayStr());
      sub.forEach(function (e) { errs.push('import.attack.' + i + '.' + e); });
    });
    return errs;
  }

  return {
    isValidDateStr: isValidDateStr,
    isValidTimeStr: isValidTimeStr,
    parseUTC: parseUTC,
    toISODate: toISODate,
    addDays: addDays,
    daysBetween: daysBetween,
    todayStr: todayStr,
    TRIGGERS: TRIGGERS,
    RELIEFS: RELIEFS,
    painBand: painBand,
    formatDurationMin: formatDurationMin,
    roundHalfAway: roundHalfAway,
    avg: avg,
    validateAttack: validateAttack,
    blankAttack: blankAttack,
    lastNDays: lastNDays,
    thisMonth: thisMonth,
    longestPainFreeGap: longestPainFreeGap,
    daysSinceLast: daysSinceLast,
    topTrigger: topTrigger,
    stats: stats,
    dailyPain: dailyPain,
    triggerCounts: triggerCounts,
    monthlyCounts: monthlyCounts,
    filterAttacks: filterAttacks,
    validateImport: validateImport
  };
});
