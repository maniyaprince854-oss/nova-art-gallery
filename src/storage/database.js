// Minimal promise-based IndexedDB wrapper.
const DB_NAME = 'wooden-catalogue';
const DB_VERSION = 1;
export const STORES = { products: 'products', categories: 'categories', images: 'images' };

let dbPromise = null;

export function openDatabase() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.products)) {
        const s = db.createObjectStore(STORES.products, { keyPath: 'id' });
        s.createIndex('categoryId', 'categoryId');
        s.createIndex('sku', 'sku');
      }
      if (!db.objectStoreNames.contains(STORES.categories)) {
        db.createObjectStore(STORES.categories, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.images)) {
        db.createObjectStore(STORES.images, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('Failed to open database'));
    };
    req.onblocked = () => console.warn('IndexedDB open blocked — close other tabs of this app.');
  });
  return dbPromise;
}

function wrap(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(storeName, mode, fn) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const t = db.transaction(storeName, mode);
    const store = t.objectStore(storeName);
    let result;
    Promise.resolve(fn(store)).then((r) => { result = r; }, reject);
    t.oncomplete = () => resolve(result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('Transaction aborted'));
  });
}

export const db = {
  getAll: (store) => tx(store, 'readonly', (s) => wrap(s.getAll())),
  get: (store, id) => tx(store, 'readonly', (s) => wrap(s.get(id))),
  put: (store, value) => tx(store, 'readwrite', (s) => wrap(s.put(value))),
  putMany: (store, values) =>
    tx(store, 'readwrite', (s) => Promise.all(values.map((v) => wrap(s.put(v))))),
  delete: (store, id) => tx(store, 'readwrite', (s) => wrap(s.delete(id))),
  deleteMany: (store, ids) =>
    tx(store, 'readwrite', (s) => Promise.all(ids.map((id) => wrap(s.delete(id))))),
  clear: (store) => tx(store, 'readwrite', (s) => wrap(s.clear())),
};

export async function clearAllStores() {
  await Promise.all(Object.values(STORES).map((s) => db.clear(s)));
}
