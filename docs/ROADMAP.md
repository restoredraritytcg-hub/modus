# Roadmap

Ideas for turning the prototype into a production app. None of these are built.

## Before selling it

- **Real accounts and cloud backup.** Data lives in one browser today. Losing the browser means losing the log.
- **Export.** CSV or JSON export of doses, workouts, meals and check-ins.
- **Legal review.** Terms of service, privacy policy and a clear not-medical-advice notice. Apps that involve hormone and peptide dosing carry extra liability and app-store review risk, so get advice before launch.
- **Calculator safeguards.** Input range checks and a prompt to confirm the result with a prescriber or pharmacist.

## Integrations

- **MyFitnessPal.** Its public API is limited to approved partners, so a direct sync isn't available to most developers. Practical alternatives are importing an export file, or using a nutrition database such as USDA FoodData Central, Open Food Facts or Nutritionix.
- **Apple Health and Google Health Connect.** Steps, sleep, weight and workouts. These need a native or hybrid wrapper, not a plain web page.
- **Wearables.** Sleep and heart-rate data through the platform health APIs above.

## Food database

The built-in list has about 40 foods. A live database needs a small backend to hold the API key and cache results. The meal sheet already has a search box that fills the macro fields, so only the data source would change.

## Product

- Dose reminders and notifications (needs a service worker or a native wrapper).
- Bloodwork log with reference ranges and charts.
- Half-life based dose charts.
- Per-compound injection-site maps.
- Custom workout templates and exercise library.
- Light theme.

## Engineering

- Split `app.js` into modules once a build step is added.
- Replace string templates with a small component layer.
- Add a service worker for offline use.
- Move `localStorage` behind a storage interface so it can be swapped for a synced store.
