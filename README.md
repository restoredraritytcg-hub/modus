# Modus

Track your hormones, training, nutrition and hydration in one daily protocol.

Modus is a mobile-first web app that rolls six daily systems into a single checklist and one completion score. It runs entirely in the browser with no build step, no backend and no account.

> **Dial in your day.**

## What's in it

| Area | What it does |
| --- | --- |
| **Today** | A daily checklist with a completion ring. Tap a row to open that section, or tap its circle to mark the task done by hand. |
| **Protocol** | Hormone and peptide schedule with titration phases and on/off cycles, dose logging, a visual injection-site rotation map, a supplement checklist, dose history, a month calendar, a peptide & injection mixer calculator (single vial, blends, syringe mixes; mcg/mg/IU; U-100, U-40 and mL syringes) and vial inventory with run-out and reorder dates. |
| **Training** | Start a workout from a template, log sets and reps, finish to save it. Also cardio sessions, step count, and a 30-day workout history you can expand session by session. |
| **Nutrition** | Calories and macros against your goals, saved meals, and a built-in food reference for quick logging. |
| **Hydration** | Quick-add ounces with a running log against a daily target. |
| **Progress** | Weight, body fat, sleep and steps with trend charts and goals, weekly adherence computed from your logs, and a Bloodwork tracker (photo/PDF upload, 24 biomarkers with range flags and trend charts). |
| **Profile** | Demographics, body-composition goals, daily targets, medical baseline and preferences. Targets drive every screen. |
| **Export** | Full JSON backup and CSV exports of doses, workouts, meals, hydration, check-ins and bloodwork. |
| **First-launch setup** | Add your own compounds and daily goals when the app first opens. Redo it any time from the menu. |

## Run it

There is nothing to install. Open `index.html` in a browser.

Or serve the folder locally:

```bash
npx serve .
# or
python3 -m http.server 8000
```

The app is designed for a phone-sized screen. On a desktop browser it shows inside a phone frame.

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main`. The workflow in `.github/workflows/pages.yml` publishes the site.

## Project layout

```
index.html              App shell and splash screen
styles.css              All styling (theme variables are at the top)
lib/storage.js          StorageAdapter (localStorage) + BlobStore (IndexedDB) — swap for Supabase later
lib/mixer.js            Mixer / syringe / vial / titration / site-rotation math (pure functions)
lib/biomarkers.js       Biomarker catalog, range flags, extractLabReport() hook
lib/export.js           JSON backup and CSV builders
app.js                  Screens, sheets and actions
favicon.svg             Modus mark
manifest.webmanifest    Lets phones add the app to the home screen
tests/smoke.test.js     Headless smoke test (Node, no dependencies)
docs/                   Feature notes and roadmap
.github/workflows/      GitHub Pages deployment
```

## How the code is organized

Scripts are plain classic `<script>` tags loaded in order from `index.html` (no build step): the four `lib/` files hold pure logic, then `app.js` holds the UI. `app.js` has these sections, in order:

- **helpers**: date formatting, icons, the logo and badge marks, the progress ring
- **data**: constants (`SITES`, `TPL`, `CARDIO`, `FOODDB`, `LIB`) and `seed()`, which builds the demo data
- **derived**: functions that compute today's stats, the next dose and workout totals
- **screens**: one function per tab (`today`, `protocol`, `training`, `nutrition`, `progress`) plus `hydration`
- **onboarding**: the first-launch setup flow
- **sheets**: the bottom-sheet forms
- **actions**: a single `act()` switch that handles every `data-a` click

Rendering is plain template strings written into the page. Clicks are handled by one delegated listener that reads `data-a` attributes.

## Make it your own

- **Name and brand:** change the wordmark in `index.html`, the `logo()` and `badge()` functions in `app.js`, and `favicon.svg`.
- **Colors:** edit the CSS variables in `:root` at the top of `styles.css`.
- **Starter data:** edit `seed()` in `app.js`. Set `onboarded:false` there to keep the setup flow on first launch.
- **Food reference:** add rows to `FOODDB` in `app.js`.
- **Workout templates and cardio types:** edit `TPL` and `CARDIO`.

## Data and privacy

App data is stored in the browser's `localStorage` under the key `modus-proto-v1` (schema v3; older v2 saves migrate automatically). Bloodwork photos and PDFs are stored in IndexedDB on the device, never in `localStorage`. Nothing is sent to a server. Clearing site data, switching browsers or using a private window starts the app fresh. Use **Export data** (menu or Profile) for a JSON backup or CSV files. There is no cloud sync yet; `lib/storage.js` is the seam where Supabase plugs in.

## Known limits

- **Demo data:** a fresh install without completing setup shows sample entries. Open the app with `?demo=1` (or tap **Try the full demo** in setup) for a fully populated demo of every feature; see `docs/FEATURES.md`.
- **No outside integrations:** there is no MyFitnessPal import, health-platform sync or live nutrition database. See `docs/ROADMAP.md`.
- **Food reference is small:** about 40 common foods with approximate per-serving values, not a full database.
- **Mixer calculator:** it does the math from the numbers you enter and checks inputs against workable ranges, but it does not know any compound or what dose is right for you. Always confirm with your prescriber or pharmacist.
- **Bloodwork:** values are entered by hand; auto-extraction from photos/PDFs needs the cloud backend. Reference ranges are typical adult-male ranges and vary by lab.
- **Reminders:** reminder preferences are saved but not delivered yet (needs notifications).

## Disclaimer

Modus is a self-tracking tool. It is not a medical device and it does not give medical advice. Talk to a licensed provider about any hormone, peptide or supplement use, and confirm dosing math with your prescriber or pharmacist.

## Tests

```bash
npm test
```

This runs a headless smoke test that renders every screen and exercises the main actions plus the mixer, vial, titration, profile, bloodwork, adherence and export logic. It needs Node 18 or newer and has no dependencies.

## License

All rights reserved. See `LICENSE`.
