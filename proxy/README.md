# Modus food proxy (FatSecret Platform API)

A tiny, zero-dependency proxy that gives Modus live grocery, restaurant and barcode nutrition lookups. Modus works fully offline without it (it falls back to the built-in food list).

## Set up in 5 steps

1. **Get FatSecret credentials.** Register at <https://platform.fatsecret.com/register> and create an app. Copy the **Client ID** and **Client Secret** (the secret is shown only once). The free **Basic** tier is enough to start; barcode lookups need the `barcode` scope (a Premier / Premier Free feature — check your dashboard; without it, search still works and the proxy drops to the `basic` scope automatically).
2. **Allow-list the proxy's IP.** FatSecret rejects calls from IPs that aren't on your key's list ("Invalid IP address detected", code 21). See [the IP catch](#the-ip-catch-read-this) below — it decides where you can host this.
3. **Set secrets.** From this folder:
   ```bash
   npm i -g wrangler && wrangler login
   wrangler secret put FATSECRET_CLIENT_ID
   wrangler secret put FATSECRET_CLIENT_SECRET
   ```
   Optional, in `wrangler.toml` under `[vars]`: `ALLOWED_ORIGIN = "https://<you>.github.io"` (defaults to `*`).
4. **Deploy.** Create a minimal `wrangler.toml` next to the script:
   ```toml
   name = "modus-food"
   main = "fatsecret-worker.js"
   compatibility_date = "2025-01-01"
   ```
   then `wrangler deploy`. You get `https://modus-food.<you>.workers.dev`. Check `…/health` returns `{"ok":true,"configured":true}`.
5. **Paste the URL into Modus** → Profile → Preferences → **Nutrition API proxy URL** → Save profile. Add meal now searches FatSecret live and shows a Barcode button.

## Endpoints

| Route | FatSecret method |
| --- | --- |
| `GET /api/foods/search?q=…&page=0&max=20` | `foods.search.v3` |
| `GET /api/foods/get?id=…` | `food.get.v4` |
| `GET /api/foods/barcode?code=<GTIN-13>` | `food.find_id_for_barcode` (v1) + `food.get.v4` |
| `GET /health` | — |

Tokens come from `https://oauth.fatsecret.com/connect/token` (`client_credentials`, scope `basic barcode`, falling back to `basic`), are cached in memory until just before they expire, and are refreshed automatically.

## The IP catch (read this)

FatSecret ties OAuth 2.0 keys to **allow-listed IP addresses**, and enforces it on API calls as well as on the token request. Cloudflare Workers don't have a fixed outbound IP, so:

- **Premier Free / Premier keys** can allow IP *ranges*. Adding `0.0.0.0/0` and `::/0` makes a Worker work, at the cost of weaker lock-down (the Worker itself never exposes your secret, and `ALLOWED_ORIGIN` limits browser use).
- **Basic keys** only accept specific IPs, so a plain Worker won't be reliable. Host the same code somewhere with a **fixed IP** instead — any small VPS or a PaaS with static egress:
  ```bash
  FATSECRET_CLIENT_ID=… FATSECRET_CLIENT_SECRET=… ALLOWED_ORIGIN=https://<you>.github.io node node-server.js
  ```
  (Node 18+, no dependencies; serve it over HTTPS — Modus runs on HTTPS, and browsers block calls to plain `http://`.) Allow-list that server's public IP in FatSecret → Manage API Keys → IP Restrictions.

If lookups fail with an `ip-not-allowed` error, this is the cause.

## Notes

- **Attribution:** FatSecret's free tiers require a visible "Powered by fatsecret" link wherever its data is shown. Modus adds it automatically.
- **Caching:** search results are cached for 5 minutes, foods for 1 hour, barcodes for 1 day (`Cache-Control`); Modus also keeps an in-memory cache per session.
- **Barcodes:** Modus converts UPC-A / EAN-13 / EAN-8 / UPC-E to the zero-padded GTIN-13 FatSecret requires before calling `/api/foods/barcode`.
- **Privacy:** only the search text or barcode number is sent to the proxy — no health data.
