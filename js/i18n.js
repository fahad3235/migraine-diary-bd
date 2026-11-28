// Migraine Diary BD \u2014 EN / \u09ac\u09be\u0982\u09b2\u09be strings. UMD export for Node tests.
// NOTE: this file is stored pure-ASCII \u2014 Bengali is written as \uXXXX
// escapes (see escape-i18n.py) so the GitHub push argv stays ASCII-safe.
'use strict';
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MDI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  var BN_DIGITS = ['\u09e6', '\u09e7', '\u09e8', '\u09e9', '\u09ea', '\u09eb', '\u09ec', '\u09ed', '\u09ee', '\u09ef'];
  function toBnDigits(s) {
    return String(s).replace(/[0-9]/g, function (d) { return BN_DIGITS[+d]; });
  }

  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_BN = ['\u099c\u09be\u09a8\u09c1', '\u09ab\u09c7\u09ac\u09cd\u09b0\u09c1', '\u09ae\u09be\u09b0\u09cd\u099a', '\u098f\u09aa\u09cd\u09b0\u09bf\u09b2', '\u09ae\u09c7', '\u099c\u09c1\u09a8', '\u099c\u09c1\u09b2\u09be\u0987', '\u0986\u0997\u09b8\u09cd\u099f', '\u09b8\u09c7\u09aa\u09cd\u099f\u09c7', '\u0985\u0995\u09cd\u099f\u09cb', '\u09a8\u09ad\u09c7', '\u09a1\u09bf\u09b8\u09c7'];

  function monthShort(m, lang) { // m: 1..12
    return lang === 'bn' ? MONTHS_BN[m - 1] : MONTHS_EN[m - 1];
  }

  // "2026-11-21" -> "21 Nov" / "\u09e8\u09e7 \u09a8\u09ad\u09c7"
  function shortDate(iso, lang) {
    var d = +iso.slice(8, 10), m = +iso.slice(5, 7);
    var ds = lang === 'bn' ? toBnDigits(d) : String(d);
    return ds + ' ' + monthShort(m, lang);
  }

  // "2026-11" -> "Nov 2026" / "\u09a8\u09ad\u09c7 \u09e8\u09e6\u09e8\u09ec"
  function monthLabel(ym, lang) {
    var m = +ym.slice(5, 7), y = ym.slice(0, 4);
    return monthShort(m, lang) + ' ' + (lang === 'bn' ? toBnDigits(y) : y);
  }

  var STRINGS = {
    en: {
      'app.title': 'Migraine Diary BD',
      'app.tagline': 'Log every migraine attack, find your triggers and patterns \u2014 fully offline.',
      'tab.dashboard': 'Dashboard',
      'tab.attacks': 'Attacks',
      'tab.data': 'Data',
      'lang.btn': '\u09ac\u09be\u0982\u09b2\u09be',
      'stat.count30': 'Attacks \u00b7 last 30 days',
      'stat.countMonth': 'Attacks \u00b7 this month',
      'stat.avgPain': 'Average pain \u00b7 30 days',
      'stat.avgDuration': 'Average duration \u00b7 30 days',
      'stat.sinceLast': 'Days since last attack',
      'stat.longestGap': 'Longest pain-free stretch',
      'stat.topTrigger': 'Most common trigger \u00b7 30 days',
      'stat.days': 'days',
      'stat.none': '\u2014',
      'stat.noTrigger': 'No trigger logged yet',
      'chart.daily.title': 'Pain by day \u2014 last 30 days',
      'chart.daily.empty': 'No attacks in the last 30 days.',
      'chart.trigger.title': 'Trigger frequency \u2014 last 30 days',
      'chart.trigger.empty': 'No triggers logged in the last 30 days.',
      'chart.monthly.title': 'Attacks per month \u2014 last 6 months',
      'chart.monthly.empty': 'No attacks logged yet.',
      'recent.title': 'Recent attacks',
      'recent.empty': 'No attacks logged yet. Add your first attack below.',
      'attack.form.title': 'Add an attack',
      'attack.form.editTitle': 'Edit attack',
      'attack.date': 'Date',
      'attack.time': 'Started at',
      'attack.duration': 'Duration (minutes)',
      'attack.duration.hint': '1\u20134320 minutes (up to 3 days)',
      'attack.pain': 'Pain level (1\u201310)',
      'attack.pain.mild': 'Mild (1\u20133)',
      'attack.pain.moderate': 'Moderate (4\u20136)',
      'attack.pain.severe': 'Severe (7\u201310)',
      'attack.aura': 'Aura / warning signs before the attack',
      'attack.aura.yes': 'Yes \u2014 I had warning signs',
      'attack.aura.no': 'No warning signs',
      'attack.triggers': 'Possible triggers (pick all that apply)',
      'attack.medication': 'Medicine taken (optional)',
      'attack.medication.ph': 'e.g. Paracetamol 500 mg',
      'attack.relief': 'Did the medicine help?',
      'attack.relief.none': 'No relief',
      'attack.relief.partial': 'Partial relief',
      'attack.relief.full': 'Full relief',
      'attack.relief.na': 'No medicine taken',
      'attack.note': 'Note (optional)',
      'attack.note.ph': 'What happened? Anything unusual?',
      'attack.save': 'Save attack',
      'attack.update': 'Update attack',
      'attack.cancel': 'Cancel edit',
      'attack.list.title': 'All attacks',
      'attack.list.empty': 'No attacks match these filters.',
      'attack.search.ph': 'Search note or medicine\u2026',
      'attack.filter.month': 'All months',
      'attack.filter.pain': 'Any pain level',
      'attack.filter.painMin': 'Pain \u2265 ',
      'attack.filter.trigger': 'Any trigger',
      'attack.delete.confirm': 'Delete this attack?',
      'attack.edit': 'Edit',
      'attack.aura.label': 'Aura',
      'attack.relief.label': 'Relief',
      'attack.med.label': 'Medicine',
      'attack.triggers.label': 'Triggers',
      'trigger.stress': 'Stress',
      'trigger.sleep-loss': 'Lack of sleep',
      'trigger.dehydration': 'Dehydration',
      'trigger.heat': 'Heat',
      'trigger.bright-light': 'Bright light',
      'trigger.loud-noise': 'Loud noise',
      'trigger.missed-meal': 'Missed meal',
      'trigger.hormonal': 'Hormonal',
      'trigger.screen-time': 'Long screen time',
      'trigger.weather-change': 'Weather change',
      'trigger.strong-smell': 'Strong smell',
      'trigger.other': 'Other',
      'band.mild': 'Mild',
      'band.moderate': 'Moderate',
      'band.severe': 'Severe',
      'data.title': 'Your data',
      'data.export': 'Export JSON',
      'data.exported': 'Data exported.',
      'data.import': 'Import JSON',
      'data.imported': 'Data imported.',
      'data.import.bad': 'Import failed: file is not valid Migraine Diary BD data.',
      'data.erase': 'Erase all data',
      'data.erase.prompt': 'Type DELETE to erase all attacks.',
      'data.erased': 'All data erased.',
      'data.erase.cancelled': 'Erase cancelled.',
      'data.counts': 'attacks stored on this device only.',
      'err.date.invalid': 'Enter a valid date (YYYY-MM-DD).',
      'err.date.future': 'Date cannot be in the future.',
      'err.date.tooOld': 'Date cannot be before 2000-01-01.',
      'err.time.invalid': 'Enter a valid start time (HH:MM, 24-hour).',
      'err.duration.range': 'Duration must be between 1 and 4320 minutes.',
      'err.pain.range': 'Pain level must be a whole number from 1 to 10.',
      'err.aura.invalid': 'Aura must be yes or no.',
      'err.triggers.invalid': 'Triggers must be chosen from the list, each at most once.',
      'err.medication.long': 'Medicine must be 60 characters or fewer.',
      'err.relief.invalid': 'Relief must be none, partial or full.',
      'err.note.long': 'Note must be 300 characters or fewer.',
      'err.invalid': 'Something is wrong with this entry.',
      'footer.note': 'Offline personal diary \u2014 all data stays in this browser. Pain levels and triggers are your own records, not a diagnosis. If attacks are frequent, severe, or new, see a doctor promptly. Sudden worst-ever headache, weakness, or vision loss needs emergency care \u2014 call 999.',
      'common.delete': 'Delete',
      'common.attacks': 'attacks',
      'common.times': 'times'
    },
    bn: {
      'app.title': '\u09ae\u09be\u0987\u0997\u09cd\u09b0\u09c7\u09a8 \u09a1\u09be\u09af\u09bc\u09c7\u09b0\u09bf \u09ac\u09bf\u09a1\u09bf',
      'app.tagline': '\u09aa\u09cd\u09b0\u09a4\u09bf\u099f\u09bf \u09ae\u09be\u0987\u0997\u09cd\u09b0\u09c7\u09a8\u09c7\u09b0 \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09b2\u09bf\u0996\u09c7 \u09b0\u09be\u0996\u09c1\u09a8, \u0995\u09be\u09b0\u09a3 \u0993 \u09a7\u09b0\u09a8 \u0996\u09c1\u0981\u099c\u09c7 \u09ac\u09c7\u09b0 \u0995\u09b0\u09c1\u09a8 \u2014 \u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u0985\u09ab\u09b2\u09be\u0987\u09a8\u09c7\u0964',
      'tab.dashboard': '\u09a1\u09cd\u09af\u09be\u09b6\u09ac\u09cb\u09b0\u09cd\u09a1',
      'tab.attacks': '\u0986\u0995\u09cd\u09b0\u09ae\u09a3',
      'tab.data': '\u09a1\u09c7\u099f\u09be',
      'lang.btn': 'English',
      'stat.count30': '\u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u00b7 \u0997\u09a4 \u09e9\u09e6 \u09a6\u09bf\u09a8\u09c7',
      'stat.countMonth': '\u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u00b7 \u098f\u0987 \u09ae\u09be\u09b8\u09c7',
      'stat.avgPain': '\u0997\u09a1\u09bc \u09ac\u09cd\u09af\u09a5\u09be \u00b7 \u09e9\u09e6 \u09a6\u09bf\u09a8\u09c7',
      'stat.avgDuration': '\u0997\u09a1\u09bc \u09b8\u09cd\u09a5\u09be\u09af\u09bc\u09bf\u09a4\u09cd\u09ac \u00b7 \u09e9\u09e6 \u09a6\u09bf\u09a8\u09c7',
      'stat.sinceLast': '\u09b6\u09c7\u09b7 \u0986\u0995\u09cd\u09b0\u09ae\u09a3\u09c7\u09b0 \u09aa\u09b0 \u09a6\u09bf\u09a8',
      'stat.longestGap': '\u09b8\u09ac\u099a\u09c7\u09af\u09bc\u09c7 \u09a6\u09c0\u09b0\u09cd\u0998 \u09ac\u09cd\u09af\u09a5\u09be\u09ae\u09c1\u0995\u09cd\u09a4 \u09b8\u09ae\u09af\u09bc',
      'stat.topTrigger': '\u09b8\u09ac\u099a\u09c7\u09af\u09bc\u09c7 \u09b8\u09be\u09a7\u09be\u09b0\u09a3 \u0995\u09be\u09b0\u09a3 \u00b7 \u09e9\u09e6 \u09a6\u09bf\u09a8\u09c7',
      'stat.days': '\u09a6\u09bf\u09a8',
      'stat.none': '\u2014',
      'stat.noTrigger': '\u098f\u0996\u09a8\u09cb \u0995\u09cb\u09a8\u09cb \u0995\u09be\u09b0\u09a3 \u09b2\u09c7\u0996\u09be \u09b9\u09af\u09bc\u09a8\u09bf',
      'chart.daily.title': '\u09a6\u09bf\u09a8 \u0985\u09a8\u09c1\u09af\u09be\u09af\u09bc\u09c0 \u09ac\u09cd\u09af\u09a5\u09be \u2014 \u0997\u09a4 \u09e9\u09e6 \u09a6\u09bf\u09a8',
      'chart.daily.empty': '\u0997\u09a4 \u09e9\u09e6 \u09a6\u09bf\u09a8\u09c7 \u0995\u09cb\u09a8\u09cb \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09a8\u09c7\u0987\u0964',
      'chart.trigger.title': '\u0995\u09be\u09b0\u09a3\u09c7\u09b0 \u09b9\u09be\u09b0 \u2014 \u0997\u09a4 \u09e9\u09e6 \u09a6\u09bf\u09a8',
      'chart.trigger.empty': '\u0997\u09a4 \u09e9\u09e6 \u09a6\u09bf\u09a8\u09c7 \u0995\u09cb\u09a8\u09cb \u0995\u09be\u09b0\u09a3 \u09b2\u09c7\u0996\u09be \u09b9\u09af\u09bc\u09a8\u09bf\u0964',
      'chart.monthly.title': '\u09ae\u09be\u09b8\u09c7 \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u2014 \u0997\u09a4 \u09ec \u09ae\u09be\u09b8',
      'chart.monthly.empty': '\u098f\u0996\u09a8\u09cb \u0995\u09cb\u09a8\u09cb \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09b2\u09c7\u0996\u09be \u09b9\u09af\u09bc\u09a8\u09bf\u0964',
      'recent.title': '\u09b8\u09be\u09ae\u09cd\u09aa\u09cd\u09b0\u09a4\u09bf\u0995 \u0986\u0995\u09cd\u09b0\u09ae\u09a3',
      'recent.empty': '\u098f\u0996\u09a8\u09cb \u0995\u09cb\u09a8\u09cb \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09b2\u09c7\u0996\u09be \u09b9\u09af\u09bc\u09a8\u09bf\u0964 \u09a8\u09bf\u099a\u09c7 \u09aa\u09cd\u09b0\u09a5\u09ae \u0986\u0995\u09cd\u09b0\u09ae\u09a3\u099f\u09bf \u09af\u09cb\u0997 \u0995\u09b0\u09c1\u09a8\u0964',
      'attack.form.title': '\u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09af\u09cb\u0997 \u0995\u09b0\u09c1\u09a8',
      'attack.form.editTitle': '\u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09b8\u09ae\u09cd\u09aa\u09be\u09a6\u09a8\u09be \u0995\u09b0\u09c1\u09a8',
      'attack.date': '\u09a4\u09be\u09b0\u09bf\u0996',
      'attack.time': '\u09b6\u09c1\u09b0\u09c1 \u09b9\u09af\u09bc\u09c7\u099b\u09bf\u09b2',
      'attack.duration': '\u09b8\u09cd\u09a5\u09be\u09af\u09bc\u09bf\u09a4\u09cd\u09ac (\u09ae\u09bf\u09a8\u09bf\u099f)',
      'attack.duration.hint': '\u09e7\u2013\u09ea\u09e9\u09e8\u09e6 \u09ae\u09bf\u09a8\u09bf\u099f (\u09b8\u09b0\u09cd\u09ac\u09cb\u099a\u09cd\u099a \u09e9 \u09a6\u09bf\u09a8)',
      'attack.pain': '\u09ac\u09cd\u09af\u09a5\u09be\u09b0 \u09ae\u09be\u09a4\u09cd\u09b0\u09be (\u09e7\u2013\u09e7\u09e6)',
      'attack.pain.mild': '\u09b9\u09be\u09b2\u0995\u09be (\u09e7\u2013\u09e9)',
      'attack.pain.moderate': '\u09ae\u09be\u099d\u09be\u09b0\u09bf (\u09ea\u2013\u09ec)',
      'attack.pain.severe': '\u09a4\u09c0\u09ac\u09cd\u09b0 (\u09ed\u2013\u09e7\u09e6)',
      'attack.aura': '\u0986\u0995\u09cd\u09b0\u09ae\u09a3\u09c7\u09b0 \u0986\u0997\u09c7 \u0986\u0997\u09be\u09ae \u09b2\u0995\u09cd\u09b7\u09a3 \u099b\u09bf\u09b2',
      'attack.aura.yes': '\u09b9\u09cd\u09af\u09be\u0981 \u2014 \u0986\u0997\u09be\u09ae \u09b2\u0995\u09cd\u09b7\u09a3 \u099b\u09bf\u09b2',
      'attack.aura.no': '\u0995\u09cb\u09a8\u09cb \u0986\u0997\u09be\u09ae \u09b2\u0995\u09cd\u09b7\u09a3 \u099b\u09bf\u09b2 \u09a8\u09be',
      'attack.triggers': '\u09b8\u09ae\u09cd\u09ad\u09be\u09ac\u09cd\u09af \u0995\u09be\u09b0\u09a3 (\u09af\u09c7\u0997\u09c1\u09b2\u09cb \u09aa\u09cd\u09b0\u09af\u09cb\u099c\u09cd\u09af \u09b8\u09ac\u0997\u09c1\u09b2\u09cb \u09ac\u09be\u099b\u09c1\u09a8)',
      'attack.medication': '\u09af\u09c7 \u0993\u09b7\u09c1\u09a7 \u0996\u09c7\u09af\u09bc\u09c7\u099b\u09c7\u09a8 (\u0990\u099a\u09cd\u099b\u09bf\u0995)',
      'attack.medication.ph': '\u09af\u09c7\u09ae\u09a8: \u09aa\u09cd\u09af\u09be\u09b0\u09be\u09b8\u09bf\u099f\u09be\u09ae\u09b2 \u09eb\u09e6\u09e6 \u09ae\u09bf\u0997\u09cd\u09b0\u09be',
      'attack.relief': '\u0993\u09b7\u09c1\u09a7\u09c7 \u0995\u09bf \u0989\u09aa\u09b6\u09ae \u09b9\u09af\u09bc\u09c7\u099b\u09c7?',
      'attack.relief.none': '\u0995\u09cb\u09a8\u09cb \u0989\u09aa\u09b6\u09ae \u09b9\u09af\u09bc\u09a8\u09bf',
      'attack.relief.partial': '\u0986\u0982\u09b6\u09bf\u0995 \u0989\u09aa\u09b6\u09ae \u09b9\u09af\u09bc\u09c7\u099b\u09c7',
      'attack.relief.full': '\u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u0989\u09aa\u09b6\u09ae \u09b9\u09af\u09bc\u09c7\u099b\u09c7',
      'attack.relief.na': '\u0993\u09b7\u09c1\u09a7 \u0996\u09be\u0987\u09a8\u09bf',
      'attack.note': '\u09ae\u09a8\u09cd\u09a4\u09ac\u09cd\u09af (\u0990\u099a\u09cd\u099b\u09bf\u0995)',
      'attack.note.ph': '\u0995\u09c0 \u09b9\u09af\u09bc\u09c7\u099b\u09bf\u09b2? \u0985\u09b8\u09cd\u09ac\u09be\u09ad\u09be\u09ac\u09bf\u0995 \u0995\u09bf\u099b\u09c1?',
      'attack.save': '\u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09a3 \u0995\u09b0\u09c1\u09a8',
      'attack.update': '\u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09b9\u09be\u09b2\u09a8\u09be\u0997\u09be\u09a6 \u0995\u09b0\u09c1\u09a8',
      'attack.cancel': '\u09b8\u09ae\u09cd\u09aa\u09be\u09a6\u09a8\u09be \u09ac\u09be\u09a4\u09bf\u09b2',
      'attack.list.title': '\u09b8\u09ac \u0986\u0995\u09cd\u09b0\u09ae\u09a3',
      'attack.list.empty': '\u098f\u0987 \u09ab\u09bf\u09b2\u09cd\u099f\u09be\u09b0\u09c7 \u0995\u09cb\u09a8\u09cb \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09a8\u09c7\u0987\u0964',
      'attack.search.ph': '\u09ae\u09a8\u09cd\u09a4\u09ac\u09cd\u09af \u09ac\u09be \u0993\u09b7\u09c1\u09a7 \u0996\u09c1\u0981\u099c\u09c1\u09a8\u2026',
      'attack.filter.month': '\u09b8\u09ac \u09ae\u09be\u09b8',
      'attack.filter.pain': '\u09af\u09c7\u0995\u09cb\u09a8\u09cb \u09ac\u09cd\u09af\u09a5\u09be\u09b0 \u09ae\u09be\u09a4\u09cd\u09b0\u09be',
      'attack.filter.painMin': '\u09ac\u09cd\u09af\u09a5\u09be \u2265 ',
      'attack.filter.trigger': '\u09af\u09c7\u0995\u09cb\u09a8\u09cb \u0995\u09be\u09b0\u09a3',
      'attack.delete.confirm': '\u098f\u0987 \u0986\u0995\u09cd\u09b0\u09ae\u09a3\u099f\u09bf \u09ae\u09c1\u099b\u09c7 \u09ab\u09c7\u09b2\u09ac\u09c7\u09a8?',
      'attack.edit': '\u09b8\u09ae\u09cd\u09aa\u09be\u09a6\u09a8\u09be',
      'attack.aura.label': '\u0986\u0997\u09be\u09ae \u09b2\u0995\u09cd\u09b7\u09a3',
      'attack.relief.label': '\u0989\u09aa\u09b6\u09ae',
      'attack.med.label': '\u0993\u09b7\u09c1\u09a7',
      'attack.triggers.label': '\u0995\u09be\u09b0\u09a3',
      'trigger.stress': '\u09ae\u09be\u09a8\u09b8\u09bf\u0995 \u099a\u09be\u09aa',
      'trigger.sleep-loss': '\u0998\u09c1\u09ae\u09c7\u09b0 \u0985\u09ad\u09be\u09ac',
      'trigger.dehydration': '\u09aa\u09be\u09a8\u09bf\u09b6\u09c2\u09a8\u09cd\u09af\u09a4\u09be',
      'trigger.heat': '\u0997\u09b0\u09ae',
      'trigger.bright-light': '\u0989\u099c\u09cd\u099c\u09cd\u09ac\u09b2 \u0986\u09b2\u09cb',
      'trigger.loud-noise': '\u099c\u09cb\u09b0\u09c7 \u09b6\u09ac\u09cd\u09a6',
      'trigger.missed-meal': '\u0996\u09be\u09ac\u09be\u09b0 \u09a8\u09be \u0996\u09be\u0993\u09af\u09bc\u09be',
      'trigger.hormonal': '\u09b9\u09b0\u09ae\u09cb\u09a8\u099c\u09a8\u09bf\u09a4',
      'trigger.screen-time': '\u09a6\u09c0\u09b0\u09cd\u0998 \u09b8\u09ae\u09af\u09bc \u09b8\u09cd\u0995\u09cd\u09b0\u09bf\u09a8',
      'trigger.weather-change': '\u0986\u09ac\u09b9\u09be\u0993\u09af\u09bc\u09be\u09b0 \u09aa\u09b0\u09bf\u09ac\u09b0\u09cd\u09a4\u09a8',
      'trigger.strong-smell': '\u09a4\u09c0\u09ac\u09cd\u09b0 \u0997\u09a8\u09cd\u09a7',
      'trigger.other': '\u0985\u09a8\u09cd\u09af\u09be\u09a8\u09cd\u09af',
      'band.mild': '\u09b9\u09be\u09b2\u0995\u09be',
      'band.moderate': '\u09ae\u09be\u099d\u09be\u09b0\u09bf',
      'band.severe': '\u09a4\u09c0\u09ac\u09cd\u09b0',
      'data.title': '\u0986\u09aa\u09a8\u09be\u09b0 \u09a1\u09c7\u099f\u09be',
      'data.export': 'JSON \u098f\u0995\u09cd\u09b8\u09aa\u09cb\u09b0\u09cd\u099f',
      'data.exported': '\u09a1\u09c7\u099f\u09be \u098f\u0995\u09cd\u09b8\u09aa\u09cb\u09b0\u09cd\u099f \u09b9\u09af\u09bc\u09c7\u099b\u09c7\u0964',
      'data.import': 'JSON \u0987\u09ae\u09aa\u09cb\u09b0\u09cd\u099f',
      'data.imported': '\u09a1\u09c7\u099f\u09be \u0987\u09ae\u09aa\u09cb\u09b0\u09cd\u099f \u09b9\u09af\u09bc\u09c7\u099b\u09c7\u0964',
      'data.import.bad': '\u0987\u09ae\u09aa\u09cb\u09b0\u09cd\u099f \u09ac\u09cd\u09af\u09b0\u09cd\u09a5: \u09ab\u09be\u0987\u09b2\u099f\u09bf \u09ac\u09c8\u09a7 \u09ae\u09be\u0987\u0997\u09cd\u09b0\u09c7\u09a8 \u09a1\u09be\u09af\u09bc\u09c7\u09b0\u09bf \u09ac\u09bf\u09a1\u09bf \u09a1\u09c7\u099f\u09be \u09a8\u09af\u09bc\u0964',
      'data.erase': '\u09b8\u09ac \u09a1\u09c7\u099f\u09be \u09ae\u09c1\u099b\u09c1\u09a8',
      'data.erase.prompt': '\u09b8\u09ac \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09ae\u09c1\u099b\u09a4\u09c7 DELETE \u09b2\u09bf\u0996\u09c1\u09a8\u0964',
      'data.erased': '\u09b8\u09ac \u09a1\u09c7\u099f\u09be \u09ae\u09cb\u099b\u09be \u09b9\u09af\u09bc\u09c7\u099b\u09c7\u0964',
      'data.erase.cancelled': '\u09ae\u09cb\u099b\u09be \u09ac\u09be\u09a4\u09bf\u09b2 \u09b9\u09af\u09bc\u09c7\u099b\u09c7\u0964',
      'data.counts': '\u099f\u09bf \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u09b6\u09c1\u09a7\u09c1 \u098f\u0987 \u09a1\u09bf\u09ad\u09be\u0987\u09b8\u09c7 \u09b8\u0982\u09b0\u0995\u09cd\u09b7\u09bf\u09a4\u0964',
      'err.date.invalid': '\u09ac\u09c8\u09a7 \u09a4\u09be\u09b0\u09bf\u0996 \u09a6\u09bf\u09a8 (YYYY-MM-DD)\u0964',
      'err.date.future': '\u09ad\u09ac\u09bf\u09b7\u09cd\u09af\u09a4\u09c7\u09b0 \u09a4\u09be\u09b0\u09bf\u0996 \u09a6\u09c7\u0993\u09af\u09bc\u09be \u09af\u09be\u09ac\u09c7 \u09a8\u09be\u0964',
      'err.date.tooOld': '\u09a4\u09be\u09b0\u09bf\u0996 \u09e8\u09e6\u09e6\u09e6-\u09e6\u09e7-\u09e6\u09e7 \u098f\u09b0 \u0986\u0997\u09c7 \u09b9\u09a4\u09c7 \u09aa\u09be\u09b0\u09ac\u09c7 \u09a8\u09be\u0964',
      'err.time.invalid': '\u09ac\u09c8\u09a7 \u09b6\u09c1\u09b0\u09c1\u09b0 \u09b8\u09ae\u09af\u09bc \u09a6\u09bf\u09a8 (HH:MM, \u09e8\u09ea \u0998\u09a3\u09cd\u099f\u09be)\u0964',
      'err.duration.range': '\u09b8\u09cd\u09a5\u09be\u09af\u09bc\u09bf\u09a4\u09cd\u09ac \u09e7 \u09a5\u09c7\u0995\u09c7 \u09ea\u09e9\u09e8\u09e6 \u09ae\u09bf\u09a8\u09bf\u099f\u09c7\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7 \u09b9\u09a4\u09c7 \u09b9\u09ac\u09c7\u0964',
      'err.pain.range': '\u09ac\u09cd\u09af\u09a5\u09be\u09b0 \u09ae\u09be\u09a4\u09cd\u09b0\u09be \u09e7 \u09a5\u09c7\u0995\u09c7 \u09e7\u09e6 \u098f\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7 \u09aa\u09c2\u09b0\u09cd\u09a3 \u09b8\u0982\u0996\u09cd\u09af\u09be \u09b9\u09a4\u09c7 \u09b9\u09ac\u09c7\u0964',
      'err.aura.invalid': '\u0986\u0997\u09be\u09ae \u09b2\u0995\u09cd\u09b7\u09a3 \u09b9\u09cd\u09af\u09be\u0981 \u09ac\u09be \u09a8\u09be \u09b9\u09a4\u09c7 \u09b9\u09ac\u09c7\u0964',
      'err.triggers.invalid': '\u0995\u09be\u09b0\u09a3 \u09a4\u09be\u09b2\u09bf\u0995\u09be \u09a5\u09c7\u0995\u09c7 \u09ac\u09be\u099b\u09a4\u09c7 \u09b9\u09ac\u09c7, \u09aa\u09cd\u09b0\u09a4\u09bf\u099f\u09bf \u098f\u0995\u09ac\u09be\u09b0\u0987\u0964',
      'err.medication.long': '\u0993\u09b7\u09c1\u09a7 \u09ec\u09e6 \u0985\u0995\u09cd\u09b7\u09b0\u09c7\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7 \u09b9\u09a4\u09c7 \u09b9\u09ac\u09c7\u0964',
      'err.relief.invalid': '\u0989\u09aa\u09b6\u09ae \u0995\u09cb\u09a8\u09cb\u099f\u09bf\u0987 \u09a8\u09af\u09bc, \u0986\u0982\u09b6\u09bf\u0995 \u09ac\u09be \u09b8\u09ae\u09cd\u09aa\u09c2\u09b0\u09cd\u09a3 \u09b9\u09a4\u09c7 \u09b9\u09ac\u09c7\u0964',
      'err.note.long': '\u09ae\u09a8\u09cd\u09a4\u09ac\u09cd\u09af \u09e9\u09e6\u09e6 \u0985\u0995\u09cd\u09b7\u09b0\u09c7\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7 \u09b9\u09a4\u09c7 \u09b9\u09ac\u09c7\u0964',
      'err.invalid': '\u098f\u0987 \u098f\u09a8\u09cd\u099f\u09cd\u09b0\u09bf\u09a4\u09c7 \u0995\u09bf\u099b\u09c1 \u09b8\u09ae\u09b8\u09cd\u09af\u09be \u0986\u099b\u09c7\u0964',
      'footer.note': '\u0985\u09ab\u09b2\u09be\u0987\u09a8 \u09ac\u09cd\u09af\u0995\u09cd\u09a4\u09bf\u0997\u09a4 \u09a1\u09be\u09af\u09bc\u09c7\u09b0\u09bf \u2014 \u09b8\u09ac \u09a1\u09c7\u099f\u09be \u098f\u0987 \u09ac\u09cd\u09b0\u09be\u0989\u099c\u09be\u09b0\u09c7\u0987 \u09a5\u09be\u0995\u09c7\u0964 \u09ac\u09cd\u09af\u09a5\u09be\u09b0 \u09ae\u09be\u09a4\u09cd\u09b0\u09be \u0993 \u0995\u09be\u09b0\u09a3 \u0986\u09aa\u09a8\u09be\u09b0 \u09a8\u09bf\u099c\u09c7\u09b0 \u09b0\u09c7\u0995\u09b0\u09cd\u09a1, \u09b0\u09cb\u0997 \u09a8\u09bf\u09b0\u09cd\u09a3\u09af\u09bc \u09a8\u09af\u09bc\u0964 \u0986\u0995\u09cd\u09b0\u09ae\u09a3 \u0998\u09a8 \u0998\u09a8, \u09a4\u09c0\u09ac\u09cd\u09b0 \u09ac\u09be \u09a8\u09a4\u09c1\u09a8 \u09b9\u09b2\u09c7 \u09a6\u09cd\u09b0\u09c1\u09a4 \u099a\u09bf\u0995\u09bf\u09ce\u09b8\u0995\u09c7\u09b0 \u0995\u09be\u099b\u09c7 \u09af\u09be\u09a8\u0964 \u09b9\u09a0\u09be\u09ce \u09aa\u09cd\u09b0\u099a\u09a3\u09cd\u09a1 \u09ae\u09be\u09a5\u09be\u09ac\u09cd\u09af\u09a5\u09be, \u09a6\u09c1\u09b0\u09cd\u09ac\u09b2\u09a4\u09be \u09ac\u09be \u09a6\u09c3\u09b7\u09cd\u099f\u09bf \u099d\u09be\u09aa\u09b8\u09be \u09b9\u09b2\u09c7 \u099c\u09b0\u09c1\u09b0\u09bf \u099a\u09bf\u0995\u09bf\u09ce\u09b8\u09be \u09a8\u09bf\u09a8 \u2014 \u09ef\u09ef\u09ef \u098f \u0995\u09b2 \u0995\u09b0\u09c1\u09a8\u0964',
      'common.delete': '\u09ae\u09c1\u099b\u09c1\u09a8',
      'common.attacks': '\u099f\u09bf \u0986\u0995\u09cd\u09b0\u09ae\u09a3',
      'common.times': '\u09ac\u09be\u09b0'
    }
  };

  // error key from logic.js -> i18n key
  var ERR_MAP = {
    'attack.date.invalid': 'err.date.invalid',
    'attack.date.future': 'err.date.future',
    'attack.date.tooOld': 'err.date.tooOld',
    'attack.time.invalid': 'err.time.invalid',
    'attack.duration.range': 'err.duration.range',
    'attack.pain.range': 'err.pain.range',
    'attack.aura.invalid': 'err.aura.invalid',
    'attack.triggers.invalid': 'err.triggers.invalid',
    'attack.medication.long': 'err.medication.long',
    'attack.relief.invalid': 'err.relief.invalid',
    'attack.note.long': 'err.note.long'
  };

  function t(lang, key) {
    var d = STRINGS[lang] || STRINGS.en;
    return d[key] != null ? d[key] : (STRINGS.en[key] || key);
  }

  function errText(lang, code) {
    return t(lang, ERR_MAP[code] || 'err.invalid');
  }

  function triggerName(lang, id) {
    return t(lang, 'trigger.' + id);
  }

  function bandName(lang, band) {
    return t(lang, 'band.' + band);
  }

  function reliefName(lang, relief) {
    if (relief === '') return t(lang, 'attack.relief.na');
    return t(lang, 'attack.relief.' + relief);
  }

  return {
    toBnDigits: toBnDigits,
    monthShort: monthShort,
    shortDate: shortDate,
    monthLabel: monthLabel,
    t: t,
    errText: errText,
    triggerName: triggerName,
    bandName: bandName,
    reliefName: reliefName,
    STRINGS: STRINGS
  };
});
