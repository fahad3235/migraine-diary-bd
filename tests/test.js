// Migraine Diary BD — Node unit tests for js/logic.js + js/i18n.js.
// Run from the project root:  node tests/test.js
// Exits non-zero if any check fails.
'use strict';
const L = require('../js/logic.js');
const I = require('../js/i18n.js');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
function close(a, b, eps) { return Math.abs(a - b) <= (eps || 1e-9); }

// ---- dates / times ----
check('valid date accepted', L.isValidDateStr('2026-11-28'));
check('2026-02-30 rejected', !L.isValidDateStr('2026-02-30'));
check('2026-02-29 rejected (not leap)', !L.isValidDateStr('2026-02-29'));
check('2028-02-29 accepted (leap)', L.isValidDateStr('2028-02-29'));
check('2026-13-01 rejected', !L.isValidDateStr('2026-13-01'));
check('short string rejected', !L.isValidDateStr('2026-1-5'));
check('non-string rejected', !L.isValidDateStr(null) && !L.isValidDateStr(20261128));
check('slash format rejected', !L.isValidDateStr('2026/11/28'));
check('addDays +1', L.addDays('2026-11-28', 1) === '2026-11-29');
check('addDays -1 across month', L.addDays('2026-11-01', -1) === '2026-10-31');
check('addDays -29 (30-day window start)', L.addDays('2026-11-28', -29) === '2026-10-30');
check('daysBetween 7', L.daysBetween('2026-11-21', '2026-11-28') === 7);
check('daysBetween negative', L.daysBetween('2026-11-28', '2026-11-21') === -7);
check('daysBetween same day', L.daysBetween('2026-11-28', '2026-11-28') === 0);
check('valid time 14:30', L.isValidTimeStr('14:30'));
check('valid time 00:00', L.isValidTimeStr('00:00'));
check('valid time 23:59', L.isValidTimeStr('23:59'));
check('time 24:00 rejected', !L.isValidTimeStr('24:00'));
check('time 9:30 rejected (needs 2 digits)', !L.isValidTimeStr('9:30'));
check('time 14:60 rejected', !L.isValidTimeStr('14:60'));
check('time empty rejected', !L.isValidTimeStr(''));

// ---- pain bands / duration formatting ----
check('pain 1 mild', L.painBand(1) === 'mild');
check('pain 3 mild', L.painBand(3) === 'mild');
check('pain 4 moderate', L.painBand(4) === 'moderate');
check('pain 6 moderate', L.painBand(6) === 'moderate');
check('pain 7 severe', L.painBand(7) === 'severe');
check('pain 10 severe', L.painBand(10) === 'severe');
check('pain 0 null', L.painBand(0) === null);
check('pain 11 null', L.painBand(11) === null);
check('duration 45 -> 45 min', L.formatDurationMin(45) === '45 min');
check('duration 60 -> 1 h', L.formatDurationMin(60) === '1 h');
check('duration 90 -> 1 h 30 min', L.formatDurationMin(90) === '1 h 30 min');
check('duration 240 -> 4 h', L.formatDurationMin(240) === '4 h');
check('duration 1440 -> 24 h', L.formatDurationMin(1440) === '24 h');
check('duration 4320 -> 72 h', L.formatDurationMin(4320) === '72 h');
check('duration null -> dash', L.formatDurationMin(null) === '-');
check('avg of empty -> null', L.avg([]) === null);
check('avg 8,6,9,5 = 7', L.avg([8, 6, 9, 5]) === 7);
check('avg duration 240,120,480,90 = 232.5', L.avg([240, 120, 480, 90]) === 232.5);

// ---- attack validation (today = 2026-11-28) ----
var TODAY = '2026-11-28';
function atk(o) {
  return Object.assign({ id: 'a1', date: '2026-11-28', onsetTime: '14:30',
    durationMin: 240, pain: 8, aura: true, triggers: ['stress', 'sleep-loss'],
    medication: 'Paracetamol', relief: 'partial', note: '' }, o);
}
check('valid attack passes', L.validateAttack(atk({}), TODAY).length === 0);
check('minimal attack passes (no med, no relief, no triggers)', L.validateAttack(atk({ triggers: [], medication: '', relief: '', note: '' }), TODAY).length === 0);
check('future date rejected', L.validateAttack(atk({ date: '2026-11-29' }), TODAY).indexOf('attack.date.future') >= 0);
check('today accepted', L.validateAttack(atk({ date: '2026-11-28' }), TODAY).length === 0);
check('bad date rejected', L.validateAttack(atk({ date: '2026-02-30' }), TODAY).indexOf('attack.date.invalid') >= 0);
check('pre-2000 date rejected', L.validateAttack(atk({ date: '1999-12-31' }), TODAY).indexOf('attack.date.tooOld') >= 0);
check('2000-01-01 accepted', L.validateAttack(atk({ date: '2000-01-01' }), TODAY).length === 0);
check('bad time rejected', L.validateAttack(atk({ onsetTime: '25:00' }), TODAY).indexOf('attack.time.invalid') >= 0);
check('empty time rejected', L.validateAttack(atk({ onsetTime: '' }), TODAY).indexOf('attack.time.invalid') >= 0);
check('duration 0 rejected', L.validateAttack(atk({ durationMin: 0 }), TODAY).indexOf('attack.duration.range') >= 0);
check('duration 4321 rejected', L.validateAttack(atk({ durationMin: 4321 }), TODAY).indexOf('attack.duration.range') >= 0);
check('duration 4320 accepted', L.validateAttack(atk({ durationMin: 4320 }), TODAY).length === 0);
check('duration 1 accepted', L.validateAttack(atk({ durationMin: 1 }), TODAY).length === 0);
check('duration 90.5 rejected (not integer)', L.validateAttack(atk({ durationMin: 90.5 }), TODAY).indexOf('attack.duration.range') >= 0);
check('pain 0 rejected', L.validateAttack(atk({ pain: 0 }), TODAY).indexOf('attack.pain.range') >= 0);
check('pain 11 rejected', L.validateAttack(atk({ pain: 11 }), TODAY).indexOf('attack.pain.range') >= 0);
check('pain 7.5 rejected (not integer)', L.validateAttack(atk({ pain: 7.5 }), TODAY).indexOf('attack.pain.range') >= 0);
check('pain 1 accepted', L.validateAttack(atk({ pain: 1 }), TODAY).length === 0);
check('pain 10 accepted', L.validateAttack(atk({ pain: 10 }), TODAY).length === 0);
check('aura non-boolean rejected', L.validateAttack(atk({ aura: 'yes' }), TODAY).indexOf('attack.aura.invalid') >= 0);
check('unknown trigger rejected', L.validateAttack(atk({ triggers: ['moonlight'] }), TODAY).indexOf('attack.triggers.invalid') >= 0);
check('duplicate trigger rejected', L.validateAttack(atk({ triggers: ['stress', 'stress'] }), TODAY).indexOf('attack.triggers.invalid') >= 0);
check('all 12 triggers accepted', L.validateAttack(atk({ triggers: L.TRIGGERS.slice() }), TODAY).length === 0);
check('medication 61 chars rejected', L.validateAttack(atk({ medication: 'x'.repeat(61) }), TODAY).indexOf('attack.medication.long') >= 0);
check('medication 60 chars accepted', L.validateAttack(atk({ medication: 'x'.repeat(60) }), TODAY).length === 0);
check('relief bad value rejected', L.validateAttack(atk({ relief: 'lots' }), TODAY).indexOf('attack.relief.invalid') >= 0);
check('relief empty accepted', L.validateAttack(atk({ relief: '' }), TODAY).length === 0);
check('note 301 chars rejected', L.validateAttack(atk({ note: 'x'.repeat(301) }), TODAY).indexOf('attack.note.long') >= 0);
check('note 300 chars accepted', L.validateAttack(atk({ note: 'x'.repeat(300) }), TODAY).length === 0);
check('null attack rejected', L.validateAttack(null, TODAY).indexOf('attack.invalid') >= 0);

// ---- stats (hand-verified) ----
var attacks = [
  atk({ id: 'a1', date: '2026-11-28', onsetTime: '14:30', durationMin: 240, pain: 8, triggers: ['stress', 'sleep-loss'] }),
  atk({ id: 'a2', date: '2026-11-26', onsetTime: '09:00', durationMin: 120, pain: 6, triggers: ['dehydration'], medication: '' }),
  atk({ id: 'a3', date: '2026-11-20', onsetTime: '18:15', durationMin: 480, pain: 9, triggers: ['stress', 'bright-light'], medication: '' }),
  atk({ id: 'a4', date: '2026-11-10', onsetTime: '11:00', durationMin: 90, pain: 5, triggers: ['heat'], medication: '' }),
  atk({ id: 'a5', date: '2026-10-15', onsetTime: '08:00', durationMin: 300, pain: 7, triggers: ['weather-change'], medication: '' })
];
var s = L.stats(attacks, TODAY);
check('stats total 5', s.total === 5);
check('stats count30 4 (Oct 15 outside window)', s.count30 === 4);
check('stats countMonth 4', s.countMonth === 4);
check('stats avgPain30 7.0', close(s.avgPain30, 7.0));
check('stats avgDuration30 232.5', close(s.avgDuration30, 232.5));
check('stats daysSinceLast 0', s.daysSinceLast === 0);
check('stats longestGap 25 (Oct 15 -> Nov 10)', s.longestGap === 25);
check('stats topTrigger30 stress x2', s.topTrigger30 && s.topTrigger30.id === 'stress' && s.topTrigger30.count === 2);

var sEmpty = L.stats([], TODAY);
check('stats empty count30 0', sEmpty.count30 === 0);
check('stats empty avgPain null', sEmpty.avgPain30 === null);
check('stats empty avgDuration null', sEmpty.avgDuration30 === null);
check('stats empty daysSinceLast null', sEmpty.daysSinceLast === null);
check('stats empty longestGap null', sEmpty.longestGap === null);
check('stats empty topTrigger null', sEmpty.topTrigger30 === null);

var sOne = L.stats([atk({ id: 'a1', date: '2026-11-25' })], TODAY);
check('single attack longestGap = days since (3)', sOne.longestGap === 3);
check('single attack daysSinceLast 3', sOne.daysSinceLast === 3);
check('single attack avgPain 8', sOne.avgPain30 === 8);

// gap beats current run: attacks Nov 1 and Nov 20, today Nov 28 -> gaps 18, current 8
var sGap = L.stats([
  atk({ id: 'g1', date: '2026-11-01' }),
  atk({ id: 'g2', date: '2026-11-20' })
], TODAY);
check('longestGap picks 18-day gap over 8-day current run', sGap.longestGap === 18);

// ---- daily pain chart data ----
var daily = L.dailyPain(attacks, TODAY, 30);
check('dailyPain returns 30 entries', daily.length === 30);
check('dailyPain first entry 2026-10-30', daily[0].date === '2026-10-30');
check('dailyPain last entry today', daily[29].date === '2026-11-28');
check('dailyPain Nov 28 maxPain 8 count 1', daily[29].maxPain === 8 && daily[29].count === 1);
check('dailyPain Nov 27 empty', daily[28].maxPain === null && daily[28].count === 0);
check('dailyPain Nov 20 maxPain 9', daily[21].maxPain === 9);
var dailyMulti = L.dailyPain([
  atk({ id: 'm1', date: '2026-11-28', pain: 4 }),
  atk({ id: 'm2', date: '2026-11-28', pain: 9 })
], TODAY, 30);
check('dailyPain two attacks same day -> max 9, count 2', dailyMulti[29].maxPain === 9 && dailyMulti[29].count === 2);

// ---- trigger counts ----
var tc = L.triggerCounts(L.lastNDays(attacks, TODAY, 30));
check('triggerCounts stress first with 2', tc[0].id === 'stress' && tc[0].count === 2);
check('triggerCounts total distinct 5', tc.length === 5);
check('triggerCounts tie broken by id asc', (function () {
  var t2 = L.triggerCounts([
    atk({ id: 't1', triggers: ['heat', 'stress'] }),
    atk({ id: 't2', triggers: ['heat', 'stress'] })
  ]);
  return t2[0].id === 'heat' && t2[1].id === 'stress'; // both 2, heat < stress
})());
check('triggerCounts empty -> []', L.triggerCounts([]).length === 0);

// ---- monthly counts ----
var mc = L.monthlyCounts(attacks, TODAY, 6);
check('monthlyCounts returns 6 months', mc.length === 6);
check('monthlyCounts last month Nov 2026 = 4', mc[5].month === '2026-11' && mc[5].count === 4);
check('monthlyCounts Oct 2026 = 1', mc[4].month === '2026-10' && mc[4].count === 1);
check('monthlyCounts Jun 2026 = 0', mc[0].month === '2026-06' && mc[0].count === 0);

// ---- filters ----
var f = L.filterAttacks(attacks, {});
check('filter none -> all 5, newest first', f.length === 5 && f[0].date === '2026-11-28' && f[4].date === '2026-10-15');
check('filter month Oct -> 1', L.filterAttacks(attacks, { month: '2026-10' }).length === 1);
check('filter month Nov -> 4', L.filterAttacks(attacks, { month: '2026-11' }).length === 4);
check('filter minPain 7 -> 3', L.filterAttacks(attacks, { minPain: 7 }).length === 3);
check('filter trigger stress -> 2', L.filterAttacks(attacks, { trigger: 'stress' }).length === 2);
check('filter trigger heat -> 1', L.filterAttacks(attacks, { trigger: 'heat' }).length === 1);
check('filter query paracetamol (med) -> 1', L.filterAttacks(attacks, { query: 'paracetamol' }).length === 1);
check('filter query PARACETAMOL case-insensitive -> 1', L.filterAttacks(attacks, { query: 'PARACETAMOL' }).length === 1);
check('filter query zzz -> 0', L.filterAttacks(attacks, { query: 'zzz' }).length === 0);
check('filter month+minPain combined', L.filterAttacks(attacks, { month: '2026-11', minPain: 8 }).length === 2);

// ---- import validation ----
var goodImport = {
  app: 'migraine-diary-bd', version: 1, lang: 'en',
  attacks: [atk({ id: 'a1' })]
};
check('valid import passes', L.validateImport(goodImport, TODAY).length === 0);
check('wrong app rejected', L.validateImport(Object.assign({}, goodImport, { app: 'other' }), TODAY).indexOf('import.app') >= 0);
check('version 2 rejected', L.validateImport(Object.assign({}, goodImport, { version: 2 }), TODAY).indexOf('import.version') >= 0);
check('attacks not array rejected', L.validateImport(Object.assign({}, goodImport, { attacks: {} }), TODAY).indexOf('import.attacks') >= 0);
check('null rejected', L.validateImport(null, TODAY).length > 0);
check('future attack in import rejected', L.validateImport(Object.assign({}, goodImport, {
  attacks: [atk({ id: 'a1', date: '2999-01-01' })]
}), TODAY).length > 0);
check('duplicate ids rejected', L.validateImport(Object.assign({}, goodImport, {
  attacks: [atk({ id: 'a1' }), atk({ id: 'a1' })]
}), TODAY).some(function (e) { return e.indexOf('dupId') >= 0; }));
check('missing id rejected', L.validateImport(Object.assign({}, goodImport, {
  attacks: [atk({ id: '' })]
}), TODAY).length > 0);
check('empty attacks array accepted', L.validateImport(Object.assign({}, goodImport, { attacks: [] }), TODAY).length === 0);

// ---- i18n ----
check('i18n en title', I.t('en', 'app.title') === 'Migraine Diary BD');
check('i18n bn title', I.t('bn', 'app.title') === 'মাইগ্রেন ডায়েরি বিডি');
check('i18n fallback to en for missing key', I.t('bn', 'nonexistent.key') === 'nonexistent.key');
check('i18n bn digits 2026', I.toBnDigits('2026') === '২০২৬');
check('i18n bn digits mixed', I.toBnDigits('7.0') === '৭.০');
check('i18n bn digits time', I.toBnDigits('14:30') === '১৪:৩০');
check('i18n shortDate en', I.shortDate('2026-11-21', 'en') === '21 Nov');
check('i18n shortDate bn', I.shortDate('2026-11-21', 'bn') === '২১ নভে');
check('i18n monthLabel en', I.monthLabel('2026-11', 'en') === 'Nov 2026');
check('i18n monthLabel bn', I.monthLabel('2026-11', 'bn') === 'নভে ২০২৬');
check('i18n trigger en stress', I.triggerName('en', 'stress') === 'Stress');
check('i18n trigger bn stress', I.triggerName('bn', 'stress') === 'মানসিক চাপ');
check('i18n band bn severe', I.bandName('bn', 'severe') === 'তীব্র');
check('i18n relief bn full', I.reliefName('bn', 'full') === 'সম্পূর্ণ উপশম হয়েছে');
check('i18n relief na en', I.reliefName('en', '') === 'No medicine taken');
check('i18n errText maps duration', I.errText('en', 'attack.duration.range').indexOf('4320') >= 0);
check('i18n errText bn pain', I.errText('bn', 'attack.pain.range').indexOf('১') >= 0);
check('i18n errText unknown code falls back', I.errText('en', 'attack.nope') === I.t('en', 'err.invalid'));

console.log('\nunit: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
