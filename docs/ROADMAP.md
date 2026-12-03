# Roadmap

Ideas for turning the prototype into a production app.

**Built since the first prototype:** JSON/CSV export, a first-launch not-medical-advice acknowledgement, calculator range checks and a verify-with-your-prescriber step, a bloodwork log with reference ranges and charts, per-compound injection-site maps, and a storage interface (`lib/storage.js`) ready for a synced store.

## Before selling it

- **Real accounts and cloud backup.** Data lives in one browser today. Losing the browser means losing the log.
- **Cloud backend (Supabase).** Auth, Postgres tables for the v3 state, Storage for bloodwork files behind `BlobStore`, and an Edge Function for lab-report OCR behind `LabBackend.extract`.
- **Legal review.** Terms of service and a privacy policy (the in-app not-medical-advice notice exists). Apps that involve hormone and peptide dosing carry extra liability and app-store review risk, so get advice before launch.

## Integrations

- **MyFitnessPal.** Its public API is limited to approved partners, so a direct sync isn't available to most developers. Practical alternatives are importing an export file, or using a nutrition database such as USDA FoodData Central, Open Food Facts or Nutritionix.
- **Apple Health and Google Health Connect.** Steps, sleep, weight and workouts. These need a native or hybrid wrapper, not a plain web page.
- **Wearables.** Sleep and heart-rate data through the platform health APIs above.

## Food database

The built-in list has about 40 foods. A live database needs a small backend to hold the API key and cache results. The meal sheet already has a search box that fills the macro fields, so only the data source would change.

## Product

- Dose reminders and notifications (needs a service worker or a native wrapper).
- Bloodwork auto-extraction (OCR) and age/sex-specific reference ranges.
- Half-life based dose charts.
- Custom workout templates and exercise library.
- Light theme.

## Engineering

- Split `app.js` into modules once a build step is added.
- Replace string templates with a small component layer.
- Add a service worker for offline use.
- Implement Supabase `StorageAdapter` / `BlobStore` against the interfaces in `lib/storage.js`.
