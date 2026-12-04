# Feature guide

## Today

The main screen shows the date, a completion ring and six rows: Hormones & peptides, Training, Cardio, Nutrition, Hydration and Supplements.

- Tap a row to open that section.
- Tap the circle on the right to mark a task complete by hand. Tap again to clear it.
- A task that is already complete from your logs can't be unchecked from Today.
- Manual checks only change the checklist and the score. They don't create log entries.
- Manual checks reset each day.

The ring is the average of the six tasks. A task counts as a full 1.0 when complete, otherwise by its progress (for example calories eaten against the goal).

## Protocol

- **Schedule:** your hormones and peptides, each with a dose, days and time. Tapping one opens a form to log the dose, pick an injection site (the least recently used site is pre-selected) and choose which vial it was drawn from. Rows show the current titration phase or cycle week.
- **Titration & cycle** (from the dose form): add ramp-up phases (for example 2 weeks at 250 mcg, then 500 mcg); the last phase continues as maintenance. Set on/off cycle weeks; off weeks pause the schedule, calendar, next-dose and adherence.
- **Supplements:** morning and evening checklists.
- **Calculator (mixer & dosage suite):**
  - *Single vial*, *Blend vial* (2–4 compounds reconstituted together; pick the compound that sizes the draw, the rest follow from concentration) and *Syringe mix* (separate vials drawn into one syringe; volumes add up).
  - Doses in mcg, mg or **IU** (HCG fills straight from your protocol).
  - **U-100**, **U-40** and **plain mL** syringes in each common size. Shows units or mL, the nearest syringe mark and how many ticks.
  - Guardrails: vial and water range checks, unit-mismatch and dose-larger-than-vial errors, syringe-overflow and tiny-draw warnings, and a "Verify before you draw" banner you must tick before saving a mix.
  - **Save as vial** turns the result into an inventory entry.
- **Vials:** reconstituted vials with amount, water, mix date, dose per injection, remaining mL and doses, estimated run-out and reorder dates, and a use-within reminder. Logging a dose (or tapping **Log draw**) takes the volume out of the linked vial; undoing a dose puts it back.
- **Sites:** a front/back body map per compound, colored by how recently each site was used, with the next suggested site highlighted.
- **History:** every logged dose, grouped by day, including volume drawn from a vial.
- **Calendar:** a month view with logged, scheduled and missed doses (cycle off weeks are skipped).

## Training

- **Workout:** pick a template (Upper Body, Lower Body, Push, Pull or Custom), edit weight and reps, tick sets, add exercises and finish. Finished workouts are saved to history.
- **Cardio:** pick a type, set minutes and distance, and log. Calories are estimated from minutes.
- **Steps:** tap quick amounts or set an exact count.
- **History:** the last 30 days of workouts with total sessions, total volume, and expandable per-session detail.

## Nutrition

- **Track:** calorie ring, macro bars and the day's meals. Tick a meal to mark it eaten.
- **Meals:** saved meals you can add with one tap.
- **Macros:** adjust calorie, protein, carb and fat goals.
- **Add meal:** search foods to fill in macros, or type them yourself. With the optional FatSecret proxy URL set (Profile → Preferences), search is live across groceries, restaurants and brands (tags like Chipotle or Kirkland), with a serving picker (1 cup, 100 g, 1 bowl…) and a 0.5×/1×/1.5×/2×/custom multiplier. A **Barcode** button scans with the browser's native `BarcodeDetector` when available and always offers manual UPC/EAN entry (converted to GTIN-13). Without a proxy, or offline, it falls back to the built-in 40 foods. FatSecret results show a "Powered by fatsecret" link. Setup: `proxy/README.md`.

## Hydration

Quick add 8, 16 or 24 oz, or log a custom amount. Each entry can be removed. With metric units set in Profile, amounts show in mL.

## Progress

- **Overview:** weight, body fat, sleep and steps with 7-day change; progress toward your Profile goals; and **weekly adherence computed from your real logs** (doses, workouts vs. training days per week, cardio, nutrition, water, supplements). Past days with no log count as missed; today counts once it's done.
- **Trends:** a line chart for each metric over 7, 14 or 30 days, with your goal as a dashed line.
- **Bloodwork:** take a photo of a lab report with the camera or upload an image/PDF. Files are kept in an on-device IndexedDB store (never in localStorage). Enter or review values in a form covering 24 TRT and peptide biomarkers (testosterone, E2, SHBG, CBC, PSA, IGF-1, LH/FSH, thyroid, lipids, glucose/HbA1c, liver and kidney). Each value is flagged Low / Normal / Optimal / High against reference and optimal ranges, and any biomarker can be charted across lab dates. Values can also be logged manually without a file. Auto-extract is stubbed (`extractLabReport`) until the cloud backend is connected.
- **History:** recent check-ins.
- **Log check-in:** record weight, body fat and sleep for today.

## Profile

Open it from the person icon on Today or from the menu. Sections: demographics (name, date of birth, biological sex, height, activity level), body composition (start/current/goal weight and body fat), daily targets (calories, macros, steps, water, sleep, cardio, training days per week), medical & protocol baseline (prescriber, clinic, goals, allergies, notes) and preferences (imperial/metric, default syringe, Nutrition API proxy URL, reminder toggles). Saving updates Today, Nutrition, Hydration, Training and Progress right away. Values are range-checked.

## Export and backup

From the menu or Profile: a full JSON backup, or CSV files for doses, workouts, meals, hydration, check-ins and bloodwork. Bloodwork files themselves stay on the device; the backup includes their details.

## Disclaimer

On first launch Modus asks you to acknowledge that it is a self-tracking tool, not medical advice. It can be reopened anytime from the menu (**About & disclaimer**).

## Demo mode
- **`?demo=1`** on the app URL opens straight into a fully populated Today screen (the not-medical-advice notice still shows once). It runs on in-memory storage, so it never touches real data, and reloading resets it. A small "Demo" chip marks every screen.
- The demo profile ("Alex Morgan") has five protocol compounds (TRT, HCG in IU, BPC-157 on an 8-on/2-off cycle, TB-500 on a 3-phase titration, a CJC-1295 + Ipamorelin blend), five saved vials with remaining doses and run-out dates (one due for reorder), 30 days of dose logs with rotating injection sites, 30 days of meals, hydration, cardio, steps and workouts, a filled-in profile, and three bloodwork panels (the latest has Low, Normal, Optimal and High flags and a sample uploaded PDF).
- **Try the full demo** (onboarding) and **Load demo data** (menu, asks for a second tap) load the same dataset into your own app. Code: `lib/demo.js`.

## First-launch setup

Four steps: welcome, add your compounds, set your goals (including your name and sleep target, which go into Profile), review. Skipping keeps the sample protocol so the app isn't empty. Open the menu on Today and choose **Redo compound & goal setup** to run it again. **Reset demo data** clears everything and returns to setup.

## Data and storage

All persistence goes through `lib/storage.js`: a `StorageAdapter` for app state (localStorage key `modus-proto-v1`, schema v3, with automatic migration from v2 saves) and a `BlobStore` for bloodwork files (IndexedDB in the browser, in-memory fallback). A Supabase adapter can replace either one without changing screens.
