/* ==========================================================================
   Modus persistence layer
   --------------------------------------------------------------------------
   Every screen reads and writes app state through `Store` (a StorageAdapter)
   and bloodwork files through `Blobs` (a BlobStore). To move to Supabase,
   implement the same two interfaces and swap them in with
   setStorageAdapter() / setBlobStore(); no screen code needs to change.

   StorageAdapter  { kind, load(): state|null, save(state): boolean, clear() }
   BlobStore       { kind, put(id, blob, meta): Promise<id>, get(id): Promise<Blob|null>,
                     remove(id): Promise<boolean>, has(id): Promise<boolean>, size(): Promise<number> }

   Large files never go into localStorage: only small metadata lives in state.
   ========================================================================== */
const STORE_KEY = 'modus-proto-v1';
const SCHEMA_VERSION = 3;

function createLocalStorageAdapter(key = STORE_KEY, ls = (typeof localStorage !== 'undefined' ? localStorage : null)) {
  return {
    kind: 'local', key,
    load() { try { const r = ls && ls.getItem(key); return r ? JSON.parse(r) : null; } catch (e) { return null; } },
    save(state) { try { if (!ls) return false; ls.setItem(key, JSON.stringify(state)); return true; } catch (e) { return false; } },
    clear() { try { ls && ls.removeItem && ls.removeItem(key); } catch (e) {} }
  };
}

function createMemoryAdapter(initial = null) {
  let raw = initial ? JSON.stringify(initial) : null;
  return {
    kind: 'memory',
    load() { return raw ? JSON.parse(raw) : null; },
    save(state) { raw = JSON.stringify(state); return true; },
    clear() { raw = null; }
  };
}

/* In-memory blob store: used in headless tests and as a fallback when IndexedDB is unavailable. */
function createMemoryBlobStore() {
  const m = new Map();
  return {
    kind: 'memory',
    async put(id, blob, meta) { m.set(id, { blob, meta: meta || {} }); return id; },
    async get(id) { const r = m.get(id); return r ? r.blob : null; },
    async remove(id) { return m.delete(id); },
    async has(id) { return m.has(id); },
    async size() { return m.size; }
  };
}

function createIdbBlobStore(dbName = 'modus-files', storeName = 'blobs') {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const rq = indexedDB.open(dbName, 1);
    rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains(storeName)) rq.result.createObjectStore(storeName); };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => {
    const t = db.transaction(storeName, mode), r = fn(t.objectStore(storeName));
    t.oncomplete = () => res(r ? r.result : undefined);
    t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  }));
  return {
    kind: 'indexeddb',
    put: (id, blob, meta) => tx('readwrite', st => st.put({ blob, meta: meta || {} }, id)).then(() => id),
    get: id => tx('readonly', st => st.get(id)).then(r => (r ? r.blob : null)),
    remove: id => tx('readwrite', st => st.delete(id)).then(() => true),
    has: id => tx('readonly', st => st.count(id)).then(n => n > 0),
    size: () => tx('readonly', st => st.count())
  };
}

/* IndexedDB when the browser has it; silently falls back to memory if it fails (e.g. private mode). */
function createBlobStore() {
  if (typeof indexedDB === 'undefined' || !indexedDB) return createMemoryBlobStore();
  const idb = createIdbBlobStore(), mem = createMemoryBlobStore();
  let failed = false;
  const wrap = fn => (...a) => failed ? mem[fn](...a) : idb[fn](...a).catch(() => { failed = true; return mem[fn](...a); });
  return { get kind() { return failed ? 'memory' : 'indexeddb'; }, put: wrap('put'), get: wrap('get'), remove: wrap('remove'), has: wrap('has'), size: wrap('size') };
}

let Store = createLocalStorageAdapter();
let Blobs = createBlobStore();
function setStorageAdapter(adapter) { Store = adapter; }
function setBlobStore(store) { Blobs = store; }
