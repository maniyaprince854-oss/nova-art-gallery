import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { openDatabase } from '../storage/database';
import * as productStore from '../storage/productStorage';
import * as categoryStore from '../storage/categoryStorage';
import { deleteImages } from '../storage/imageStorage';
import { loadSettings, saveSettings, isSeeded, clearSettings, DEFAULT_SETTINGS } from '../storage/settingsStorage';
import { exportBackup, importBackup } from '../storage/backup';
import { clearAllStores } from '../storage/database';
import { clearImageCache } from '../storage/imageStorage';
import { generateSku } from '../utils/helpers';
import {
  syncFromLive, applyLiveCatalogue, fetchLiveCatalogue, publishToGitHub, hasUnpublishedChanges, markUnpublished,
} from '../storage/livePublish';

const CatalogueContext = createContext(null);
const channelName = 'wooden-catalogue-sync';

// One-time upgrades for older demo catalogues (each is a no-op once done).
// Sample data code is only downloaded when it is needed (never on the published website).
const DEMO_FLAGS = ['wc_sample_photos_v1', 'wc_demo_pricing_v1', 'wc_demo_marketplaces_v1'];
async function runDemoUpgrades() {
  if (DEMO_FLAGS.every((k) => localStorage.getItem(k) === '1')) return;
  const { upgradeSamplePhotos, upgradeDemoPricing, upgradeDemoMarketplaces } = await import('../storage/seedData');
  try { await upgradeSamplePhotos(); } catch (e) { console.warn('Sample photo upgrade skipped', e); }
  try { await upgradeDemoPricing(); } catch (e) { console.warn('Demo pricing upgrade skipped', e); }
  try { await upgradeDemoMarketplaces(); } catch (e) { console.warn('Demo marketplace upgrade skipped', e); }
}

// Module-level guard so first-launch seeding runs exactly once (StrictMode double-invokes effects).
let seedPromise = null;
function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const sync = () =>
        syncFromLive().catch((e) => {
          console.warn('Live catalogue sync skipped', e);
          return { state: e?.code === 'OFFLINE' ? 'offline' : 'none' };
        });
      // Returning visitor: give the website a moment to deliver the newest version so nobody sees an
      // old copy first. On a slow connection, show this browser's copy and finish in the background
      // (the page refreshes itself when the newer version arrives).
      if (isSeeded()) {
        await runDemoUpgrades();
        const pending = sync();
        const quick = await Promise.race([pending, new Promise((r) => setTimeout(() => r(null), 3000))]);
        return quick || { state: 'background', pending };
      }
      // First visit: the published website catalogue wins over demo data.
      const live = await sync();
      if (live.state === 'offline') {
        // Never show sample products to a customer just because the connection was bad.
        throw new Error('Could not load the products. Check your internet connection and try again.');
      }
      if (live.state !== 'none') return live;
      if (!isSeeded()) {
        const [p, c] = await Promise.all([productStore.getProducts(), categoryStore.getCategories()]);
        if (!p.length && !c.length) await (await import('../storage/seedData')).seedDemoData();
        else localStorage.setItem('wc_seeded_v1', '1');
      }
      await runDemoUpgrades();
      return live;
    })().finally(() => {
      seedPromise = null;
    });
  }
  return seedPromise;
}

export function CatalogueProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettings] = useState(loadSettings);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState(null);
  const [unpublished, setUnpublished] = useState(hasUnpublishedChanges);
  const [liveState, setLiveState] = useState(null); // result of the last start-up sync
  // Background publishing: { state: 'idle' | 'waiting' | 'publishing' | 'done' | 'error', message, error, result }
  const [publishStatus, setPublishStatus] = useState({ state: 'idle' });
  const pub = useRef({ timer: null, running: null, again: false, edits: 0 });
  const channel = useRef(null);

  const reload = useCallback(async () => {
    const [p, c] = await Promise.all([productStore.getProducts(), categoryStore.getCategories()]);
    setProducts(p);
    setCategories(c);
    setSettings(loadSettings());
  }, []);

  const init = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      await openDatabase();
      const seeded = await ensureSeeded();
      setLiveState(seeded.pending ? null : seeded);
      await reload();
      setUnpublished(hasUnpublishedChanges());
      setStatus('ready');
      const applyResult = async (r) => {
        setLiveState(r);
        if (r.state === 'applied') {
          await reload();
          setUnpublished(false);
          channel.current?.postMessage('changed');
        }
        return r;
      };
      const first = seeded.pending ? await seeded.pending.then(applyResult) : seeded;
      // The fast early copy can be up to a minute behind right after publishing — double-check
      // GitHub directly in the background and refresh if something newer is there.
      if (first?.live?.early) {
        syncFromLive()
          .then((r) => (r.state === 'applied' || r.state === 'kept-local' ? applyResult(r) : null))
          .catch(() => {});
      }
    } catch (e) {
      console.error(e);
      setError(e?.message || 'Unable to load the catalogue.');
      setStatus('error');
    }
  }, [reload]);

  useEffect(() => {
    init();
  }, [init]);

  // Mobile browsers bring old tabs back from memory without reloading them, so check the website
  // again whenever the page becomes visible (at most every 30 seconds) or the internet comes back.
  useEffect(() => {
    let last = Date.now();
    let busy = false;
    const check = async (force = false) => {
      if (busy || pub.current.running || document.visibilityState !== 'visible') return;
      if (!force && Date.now() - last < 30000) return;
      busy = true;
      last = Date.now();
      try {
        const r = await syncFromLive();
        if (r.state === 'applied') {
          await reload();
          setUnpublished(false);
          channel.current?.postMessage('changed');
        }
        if (r.state !== 'current') setLiveState(r);
      } catch (e) {
        console.warn('Update check skipped', e);
      } finally {
        busy = false;
      }
    };
    const onVisible = () => check();
    const onShow = (e) => e.persisted && check(true);
    const onOnline = () => check(true);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onShow);
    window.addEventListener('online', onOnline);
    window.addEventListener('focus', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onShow);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('focus', onVisible);
    };
  }, [reload]);

  // Keep multiple open tabs (e.g. admin + public site) in sync.
  useEffect(() => {
    if (!('BroadcastChannel' in window)) return undefined;
    const ch = new BroadcastChannel(channelName);
    ch.onmessage = () => {
      setUnpublished(hasUnpublishedChanges());
      reload().catch(console.error);
    };
    channel.current = ch;
    return () => ch.close();
  }, [reload]);

  /** Publish now (or right after the publish that is already running). Resolves with the result. */
  const runPublish = useCallback(async (opts = {}) => {
    const p = pub.current;
    clearTimeout(p.timer);
    if (p.running) {
      p.again = true;
      return p.running;
    }
    const task = (async () => {
      let result;
      do {
        p.again = false;
        const editsAtStart = p.edits;
        setPublishStatus({ state: 'publishing', message: 'Publishing…' });
        try {
          result = await publishToGitHub(undefined, (message) => setPublishStatus({ state: 'publishing', message }), opts);
        } catch (e) {
          setPublishStatus({ state: e.code === 'TOKEN' ? 'needs-token' : 'error', error: e.message || 'Publishing failed' });
          if (e.code === 'NEWER') setLiveState({ state: 'kept-local' });
          setUnpublished(true);
          markUnpublished();
          throw e;
        }
        // Something was saved while uploading — it is not online yet, so go again.
        if (p.edits !== editsAtStart) {
          markUnpublished();
          p.again = true;
        }
      } while (p.again);
      setUnpublished(false);
      setLiveState({ state: 'current' });
      setPublishStatus({ state: 'done', result, at: Date.now() });
      channel.current?.postMessage('changed');
      return result;
    })();
    p.running = task;
    try {
      return await task;
    } finally {
      p.running = null;
    }
  }, []);

  /** After a save: nothing goes online until the admin presses Publish. */
  const noteEdit = useCallback(() => {
    const p = pub.current;
    p.edits += 1; // a save during a running publish → that publish runs once more
    setPublishStatus((s) => (s.state === 'done' ? { state: 'idle' } : s));
  }, []);

  const mutate = useCallback(
    async (fn) => {
      const result = await fn();
      markUnpublished();
      setUnpublished(true);
      await reload();
      channel.current?.postMessage('changed');
      noteEdit();
      return result;
    },
    [reload, noteEdit],
  );

  const actions = useMemo(
    () => ({
      reload,
      retry: init,
      saveProduct: (data) => mutate(() => productStore.saveProduct(data)),
      deleteProduct: (id) => mutate(() => productStore.deleteProduct(id)),
      duplicateProduct: (product) =>
        mutate(() => {
          const cat = categories.find((c) => c.id === product.categoryId);
          return productStore.duplicateProduct(product, generateSku(cat?.name || '', products));
        }),
      toggleFeatured: (p) => mutate(() => productStore.updateProductFields(p.id, { featured: !p.featured })),
      togglePublished: (p) =>
        mutate(() => productStore.updateProductFields(p.id, { status: p.status === 'published' ? 'draft' : 'published' })),
      showProducts: (ids) =>
        mutate(async () => {
          for (const id of ids) await productStore.updateProductFields(id, { status: 'published' });
        }),
      moveProducts: (ids, categoryId) =>
        mutate(async () => {
          for (const id of ids) await productStore.updateProductFields(id, { categoryId });
        }),
      saveCategory: (data) => mutate(() => categoryStore.saveCategory(data)),
      deleteCategory: (id) =>
        mutate(() => categoryStore.deleteCategory(id, products.filter((p) => p.categoryId === id).length)),
      reorderCategories: (ids) => mutate(() => categoryStore.reorderCategories(ids)),
      toggleCategoryStatus: (c) =>
        mutate(() => categoryStore.saveCategory({ ...c, status: c.status === 'active' ? 'inactive' : 'active' })),
      updateSettings: (patch) =>
        mutate(async () => {
          const current = loadSettings();
          const next = { ...current, ...patch };
          // Clean up image blobs that were replaced
          const imageKeys = ['logoImageId', 'faviconImageId', 'heroImageId', 'aboutImageId'];
          const stale = imageKeys.filter((k) => k in patch && current[k] && current[k] !== patch[k]).map((k) => current[k]);
          saveSettings(next);
          if (stale.length) await deleteImages(stale);
          return next;
        }),
      resetDemoData: () => mutate(async () => (await import('../storage/seedData')).seedDemoData()),
      clearAllData: () =>
        mutate(async () => {
          clearImageCache();
          await clearAllStores();
          clearSettings();
          saveSettings({ ...DEFAULT_SETTINGS });
          localStorage.setItem('wc_seeded_v1', '1');
        }),
      exportBackup: () => exportBackup(),
      importBackup: (file) => mutate(() => importBackup(file)),
      publish: (opts) => runPublish(opts),
      /** Throw away this browser's copy and load what is on the live website. */
      loadLiveVersion: async () => {
        const live = await fetchLiveCatalogue();
        if (!live) throw new Error('Nothing has been published to the website yet.');
        await applyLiveCatalogue(live);
        setUnpublished(false);
        setLiveState({ state: 'current', live });
        await reload();
        channel.current?.postMessage('changed');
        return live;
      },
    }),
    [mutate, reload, init, runPublish, categories, products],
  );

  const derived = useMemo(() => {
    const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));
    const countByCategory = {};
    const publicCountByCategory = {};
    for (const p of products) {
      countByCategory[p.categoryId] = (countByCategory[p.categoryId] || 0) + 1;
    }
    const activeCategories = categories.filter((c) => c.status === 'active');
    const publicProducts = products.filter(
      (p) => p.status === 'published' && categoryById[p.categoryId]?.status === 'active',
    );
    for (const p of publicProducts) {
      publicCountByCategory[p.categoryId] = (publicCountByCategory[p.categoryId] || 0) + 1;
    }
    return { categoryById, countByCategory, publicCountByCategory, activeCategories, publicProducts };
  }, [products, categories]);

  const value = useMemo(
    () => ({ products, categories, settings, status, error, unpublished, liveState, publishStatus, ...derived, ...actions }),
    [products, categories, settings, status, error, unpublished, liveState, publishStatus, derived, actions],
  );

  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export const useCatalogue = () => useContext(CatalogueContext);
