/* Modus ↔ FatSecret Platform API proxy — a zero-dependency Cloudflare Worker.
 *
 * Why it exists: FatSecret's OAuth 2.0 needs your Client Secret and (usually) an allow-listed IP,
 * neither of which can live in a browser. Modus calls this Worker; the Worker calls FatSecret.
 *
 *   GET /api/foods/search?q=chipotle+bowl&page=0&max=20   → foods.search.v3
 *   GET /api/foods/get?id=33691                           → food.get.v4
 *   GET /api/foods/barcode?code=0049000028911             → food.find_id_for_barcode (v1) + food.get.v4
 *   GET /health                                           → { ok, configured }
 *
 * Secrets:  FATSECRET_CLIENT_ID, FATSECRET_CLIENT_SECRET    (wrangler secret put …)
 * Optional: ALLOWED_ORIGIN  (default "*"; set to https://<you>.github.io to lock it to your Modus site)
 *           FATSECRET_SCOPE (default "basic barcode"; falls back to "basic" if the key has no barcode scope)
 */
const TOKEN_URL = 'https://oauth.fatsecret.com/connect/token';
const API = 'https://platform.fatsecret.com/rest';
const SEARCH_URL = API + '/foods/search/v3';
const FOOD_URL = API + '/food/v4';
const BARCODE_URL = API + '/food/barcode/find-by-id/v1';
const REFRESH_MARGIN_MS = 5 * 60 * 1000; // renew a token 5 min before it expires

/* Token cache lives in module memory: it survives while the isolate is warm, and is re-fetched otherwise. */
const tokens = new Map(); // scope → { token, exp }
let tokenFlight = null;

function cors(env) {
  return {
    'Access-Control-Allow-Origin': (env && env.ALLOWED_ORIGIN) || '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}
function json(env, status, body, cache) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache || 'no-store', ...cors(env) },
  });
}
const fail = (env, status, code, message) => json(env, status, { error: { code, message } });

async function requestToken(env, scope) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + btoa(env.FATSECRET_CLIENT_ID + ':' + env.FATSECRET_CLIENT_SECRET),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials&scope=' + encodeURIComponent(scope),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token) {
    const err = new Error(body.error_description || body.error || 'Token request failed (' + res.status + ')');
    err.invalidScope = body.error === 'invalid_scope';
    throw err;
  }
  return { token: body.access_token, exp: Date.now() + (body.expires_in || 3600) * 1000 };
}

/* Returns { token, scope }. Tries "basic barcode"; if FatSecret says the key lacks a scope, uses "basic" alone. */
async function getToken(env) {
  const wanted = (env.FATSECRET_SCOPE || 'basic barcode').trim();
  for (const scope of [wanted, 'basic']) {
    const hit = tokens.get(scope);
    if (hit && hit.exp - REFRESH_MARGIN_MS > Date.now()) return { token: hit.token, scope };
  }
  if (tokenFlight) return tokenFlight; // one token request at a time
  tokenFlight = (async () => {
    try {
      let scope = wanted;
      let t;
      try {
        t = await requestToken(env, scope);
      } catch (e) {
        if (!e.invalidScope || scope === 'basic') throw e;
        scope = 'basic';
        t = await requestToken(env, scope);
      }
      tokens.set(scope, t);
      return { token: t.token, scope };
    } finally {
      tokenFlight = null;
    }
  })();
  return tokenFlight;
}

/* Calls a FatSecret endpoint; on 401 / expired-token errors, fetches a fresh token once and retries. */
async function fatsecret(env, url, params) {
  const qs = new URLSearchParams({ ...params, format: 'json' });
  for (let attempt = 0; attempt < 2; attempt++) {
    const { token, scope } = await getToken(env);
    const res = await fetch(url + '?' + qs, { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' } });
    const body = await res.json().catch(() => null);
    const code = body && body.error && body.error.code;
    if ((res.status === 401 || code === 13) && attempt === 0) { tokens.clear(); continue; }
    return { status: res.status, body, scope };
  }
}

/* FatSecret reports errors as HTTP 200 + { error: { code, message } }. Map those to useful statuses. */
function apiError(env, r) {
  const e = r.body && r.body.error;
  if (!e) return null;
  if (e.code === 21) return fail(env, 502, 'ip-not-allowed', e.message + ' — add this server’s outbound IP in FatSecret → Manage API Keys → IP Restrictions (see proxy/README.md).');
  if (e.code === 14) return fail(env, 403, 'no-scope', e.message);
  if (e.code === 106 || e.code === 108) return fail(env, 404, 'not-found', e.message);
  return fail(env, 502, 'fatsecret-' + e.code, e.message || 'FatSecret error');
}

const int = (v, d, lo, hi) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };

async function handle(request, env) {
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });
  if (request.method !== 'GET') return fail(env, 405, 'method', 'Use GET.');
  const path = url.pathname.replace(/\/+$/, '');
  if (path === '/health' || path === '' || path === '/')
    return json(env, 200, { ok: true, service: 'modus-fatsecret-proxy', configured: !!(env.FATSECRET_CLIENT_ID && env.FATSECRET_CLIENT_SECRET) });
  if (!env.FATSECRET_CLIENT_ID || !env.FATSECRET_CLIENT_SECRET)
    return fail(env, 500, 'not-configured', 'Set FATSECRET_CLIENT_ID and FATSECRET_CLIENT_SECRET (see proxy/README.md).');

  try {
    if (path === '/api/foods/search') {
      const q = (url.searchParams.get('q') || '').trim();
      if (!q) return fail(env, 400, 'bad-request', 'Missing q.');
      const r = await fatsecret(env, SEARCH_URL, {
        search_expression: q.slice(0, 120),
        page_number: int(url.searchParams.get('page'), 0, 0, 100),
        max_results: int(url.searchParams.get('max'), 20, 1, 50),
      });
      return apiError(env, r) || json(env, 200, r.body, 'public, max-age=300');
    }

    if (path === '/api/foods/get') {
      const id = (url.searchParams.get('id') || '').replace(/\D/g, '');
      if (!id) return fail(env, 400, 'bad-request', 'Missing id.');
      const r = await fatsecret(env, FOOD_URL, { food_id: id });
      return apiError(env, r) || json(env, 200, r.body, 'public, max-age=3600');
    }

    if (path === '/api/foods/barcode') {
      const code = (url.searchParams.get('code') || '').replace(/\D/g, '');
      if (!code || code.length > 13) return fail(env, 400, 'bad-request', 'code must be a GTIN-13 (13 digits, zero-padded).');
      const gtin = code.padStart(13, '0');
      const found = await fatsecret(env, BARCODE_URL, { barcode: gtin });
      const err = apiError(env, found);
      if (err) return err;
      const id = found.body && found.body.food_id && (found.body.food_id.value ?? found.body.food_id);
      if (!id || String(id) === '0') return fail(env, 404, 'not-found', 'No food matches barcode ' + gtin + '.');
      const food = await fatsecret(env, FOOD_URL, { food_id: String(id) });
      return apiError(env, food) || json(env, 200, { barcode: gtin, ...food.body }, 'public, max-age=86400');
    }

    return fail(env, 404, 'not-found', 'Unknown route.');
  } catch (e) {
    return fail(env, 502, 'upstream', e && e.message ? e.message : 'Upstream error');
  }
}

export default { fetch: handle };
export { handle };
