# Migraine Diary BD

An offline, bilingual (English / বাংলা) migraine diary for Bangladesh. Log every
migraine attack — date, start time, duration, pain level, aura, triggers,
medicine and relief — and see your patterns: 30-day pain chart, trigger
frequency, monthly counts, longest pain-free stretch, and most common trigger.
All data stays in your browser (localStorage). No account, no server, no
network requests.

## Problem

Migraine is common and badly under-tracked: people forget when attacks
happened, what triggered them, and whether a medicine actually helped. A
doctor's visit goes better with a real log — dates, pain levels, triggers —
than with "it happens a lot". This diary is that log, in Bangla and English,
working fully offline on any phone.

## Features

- **Attack log (CRUD)** — date, start time (24-hour), duration 1–4320 min,
  pain 1–10 slider with Mild / Moderate / Severe bands, aura yes/no, up to 12
  triggers, medicine, relief (none / partial / full), free-text note.
- **Dashboard** — attacks in the last 30 days and this month, average pain
  and duration (30 days), days since last attack, longest pain-free stretch,
  most common trigger.
- **Charts (SVG, no libraries)** — pain by day for the last 30 days, trigger
  frequency (top 8), attacks per month for the last 6 months.
- **History + filters** — filter by month, minimum pain level, trigger, and
  free-text search over notes and medicine; edit and delete any attack.
- **Data portability** — JSON export / import with strict validation (wrong
  app, wrong version, bad dates, duplicate ids all rejected, existing data
  kept), typed-`DELETE` erase-all.
- **Bilingual** — full English / বাংলা toggle, persisted across reloads,
  Bengali digits (১২৩) throughout.
- **Offline & private** — zero network requests; ships empty with no demo
  data; user-entered text is rendered as text (XSS-safe).
- **Mobile-first** — verified at 390 px with no horizontal overflow.

## Triggers covered

Stress, lack of sleep, dehydration, heat, bright light, loud noise, missed
meal, hormonal, long screen time, weather change, strong smell, other.

## Definitions used

- **Pain bands:** 1–3 Mild, 4–6 Moderate, 7–10 Severe (a common clinical
  grouping, shown as bands only — not a diagnosis).
- **Longest pain-free stretch:** the largest whole-day gap between two
  consecutive logged attacks, or the run from the last attack to today,
  whichever is longer.
- **30-day window:** the 30 calendar days ending today, inclusive.

## Stack

Vanilla HTML + CSS + JavaScript. No frameworks, no build step, no npm
dependencies. Pure-logic module (`js/logic.js`) is shared between the app and
the Node unit tests; `js/i18n.js` holds the English / বাংলা strings (Bengali
stored as `\uXXXX` escapes so sources stay pure ASCII); `js/app.js` wires the
DOM.

## Prerequisites

Any modern browser. For the tests: Node.js 18+ and a headless Chromium
(the smoke test uses the Playwright-cached `headless_shell`; see
`tests/smoke.mjs` for the path).

## Install & run

```bash
# Just open it — no build step:
open index.html            # or serve it:
python3 -m http.server     # then visit http://localhost:8000
```

## Testing

```bash
node tests/test.js          # 139 Node unit tests (logic + i18n)
node tests/smoke.mjs 1280   # 72 headless-Chrome checks, desktop 1280x800
node tests/smoke.mjs 390    # 72 headless-Chrome checks, mobile 390x844
```

The smoke test runs with `?asof=2026-11-28` so "today" is deterministic.
Hand-verified numbers in the suite: 4 attacks (28 Nov pain 8 / 240 min,
26 Nov pain 6 / 120 min, 20 Nov pain 9 / 480 min, 10 Nov pain 5 / 90 min)
give average pain 7.0, average duration 3 h 53 min, 0 days since last attack,
longest pain-free stretch 9 days, top trigger Stress ×2. Edit, delete,
filters, bad/good import, reload persistence, Bengali toggle and typed-DELETE
erase are all exercised; screenshots land in `tests/smoke-1280.png` and
`tests/smoke-390.png`.

## Deployment

Static site — any static host works. GitHub Pages: push to `main`, enable
Pages (branch `main`, folder `/ (root)`).

## Limitations

- Dates are calendar dates (Asia/Dhaka day boundaries are the browser's local
  day); times are start times only, no end-time tracking.
- Pain levels and trigger lists are self-reported; this is a personal diary,
  not a medical device or a diagnosis. Frequent, severe, or new attacks
  need a doctor; sudden worst-ever headache, weakness, or vision loss needs
  emergency care — call 999.
- Data lives in one browser's localStorage; export JSON regularly to back up.
  Import replaces all attacks (max 5,000 per file).

## Status

Complete MVP — built, tested (139/139 unit, 72/72 smoke desktop, 72/72 smoke
mobile, 0 console errors, 0 network requests), published on GitHub Pages.
