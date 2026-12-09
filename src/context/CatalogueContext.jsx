import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { openDatabase } from '../storage/database';
import * as productStore from '../storage/productStorage';
import * as categoryStore from '../storage/categoryStorage';
import { deleteImages } from '../storage/imageStorage';
import { loadSettings, saveSettings, isSeeded, clearSettings, DEFAULT_SETTINGS } from '../storage/settingsStorage';
import { seedDemoData, upgradeSamplePhotos, upgradeDemoPricing, upgradeDemoMarketplaces } from '../storage/seedData';
import { exportBackup, importBackup } from '../storage/backup';
import { clearAllStores } from '../storage/database';
import { clearImageCache } from '../storage/imageStorage';
import { generateSku } from '../utils/helpers';
import {
  syncFromLive, applyLiveCatalogue, fetchLiveCatalogue, publishToGitHub, hasUnpublishedChanges, markUnpublished,
} from '../storage/livePublish';

const CatalogueContext = createContext(null);
const channelName = 'wooden-catalogue-sync';

// Module-level guard so first-launch seeding runs exactly once (StrictMode double-invokes effects).
let seedPromise = null;
function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      // The published website catalogue wins over demo data (and over older local copies).
      const live = await syncFromLive().catch((e) => {
        console.warn('Live catalogue sync skipped', e);
        return { state: 'none' };
      });
      if (live.state !== 'none') return live;
      if (!isSeeded()) {
        const [p, c] = await Promise.all([productStore.getProducts(), categoryStore.getCategories()]);
        if (!p.length && !c.length) await seedDemoData();
        else localStorage.setItem('wc_seeded_v1', '1');
      }
      // Older demo catalogues: replace drawn sample art with the real sample photos.
      try { await upgradeSamplePhotos(); } catch (e) { console.warn('Sample photo upgrade skipped', e); }
      try { await upgradeDemoPricing(); } catch (e) { console.warn('Demo pricing upgrade skipped', e); }
      try { await upgradeDemoMarketplaces(); } catch (e) { console.warn('Demo marketplace upgrade skipped', e); }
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
      setLiveState(await ensureSeeded());
      await reload();
      setUnpublished(hasUnpublishedChanges());
      setStatus('ready');
    } catch (e) {
      console.error(e);
      setError(e?.message || 'Unable to load the catalogue.');
      setStatus('error');
    }
  }, [reload]);

  useEffect(() => {
    init();
  }, [init]);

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

  const mutate = useCallback(
    async (fn) => {
      const result = await fn();
      markUnpublished();
      setUnpublished(true);
      await reload();
      channel.current?.postMessage('changed');
      return result;
    },
    [reload],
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
      resetDemoData: () => mutate(() => seedDemoData()),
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
      publish: async (onProgress) => {
        const result = await publishToGitHub(undefined, onProgress);
        setUnpublished(false);
        setLiveState({ state: 'current' });
        channel.current?.postMessage('changed');
        return result;
      },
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
    [mutate, reload, init, categories, products],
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
    () => ({ products, categories, settings, status, error, unpublished, liveState, ...derived, ...actions }),
    [products, categories, settings, status, error, unpublished, liveState, derived, actions],
  );

  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export const useCatalogue = () => useContext(CatalogueContext);
