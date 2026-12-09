// Live website sync.
//
// The admin works on a copy of the catalogue in their browser (IndexedDB). "Publish" commits that
// copy — catalogue.json plus every image file — to the GitHub Pages branch, using the GitHub API
// straight from the browser. Every visitor's browser then loads the newest published catalogue
// from `<site>/live/catalogue.json` on start-up.
import { db, STORES, clearAllStores } from './database';
import { clearImageCache, recordBlob } from './imageStorage';
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from './settingsStorage';

const BASE = import.meta.env.BASE_URL;
const LIVE_DIR = 'live';
const VERSION_KEY = 'wc_live_version';
const DIRTY_KEY = 'wc_unpublished';
const CONFIG_KEY = 'wc_publish_config';
const PUBLISHED_AT_KEY = 'wc_last_publish';

export const DEFAULT_PUBLISH_CONFIG = {
  owner: 'maniyaprince854-oss',
  repo: 'nova-art-gallery',
  branch: 'gh-pages',
  token: '',
  autoPublish: true, // publish by itself a moment after every save
};

// ---------------------------------------------------------------- local state

export function loadPublishConfig() {
  try {
    return { ...DEFAULT_PUBLISH_CONFIG, ...JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}') };
  } catch {
    return { ...DEFAULT_PUBLISH_CONFIG };
  }
}

/** The token is kept only in this browser — it is never written into the published catalogue. */
export function savePublishConfig(cfg) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify({ ...loadPublishConfig(), ...cfg }));
}

export const liveSiteUrl = ({ owner, repo } = loadPublishConfig()) =>
  repo.toLowerCase() === `${owner.toLowerCase()}.github.io`
    ? `https://${owner.toLowerCase()}.github.io/`
    : `https://${owner.toLowerCase()}.github.io/${repo}/`;

export const hasUnpublishedChanges = () => localStorage.getItem(DIRTY_KEY) === '1';
export const markUnpublished = () => localStorage.setItem(DIRTY_KEY, '1');
export const lastPublishedAt = () => localStorage.getItem(PUBLISHED_AT_KEY);
export const loadedLiveVersion = () => localStorage.getItem(VERSION_KEY);

// ---------------------------------------------------------------- reading the live catalogue

async function readCatalogue(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return null;
  const data = JSON.parse(await res.text());
  if (data?.app !== 'wooden-catalogue' || !data.publishedAt || !Array.isArray(data.products)) return null;
  return data;
}

/**
 * Newest published catalogue.
 * 1. Straight from GitHub at the branch's latest commit — visible seconds after publishing,
 *    no waiting for GitHub Pages to rebuild. Files at a commit id never change, so caching is safe.
 * 2. Fallback: the copy served by GitHub Pages itself (e.g. if the GitHub API rate limit is hit).
 */
export async function fetchLiveCatalogue() {
  const { owner, repo, branch } = loadPublishConfig();
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits/${encodeURIComponent(branch)}`, {
      headers: { Accept: 'application/vnd.github.sha' },
      cache: 'no-store',
      signal: AbortSignal.timeout?.(10000),
    });
    if (res.ok) {
      const sha = (await res.text()).trim();
      if (/^[0-9a-f]{40}$/.test(sha)) {
        const base = `https://raw.githubusercontent.com/${owner}/${repo}/${sha}/${LIVE_DIR}/`;
        const data = await readCatalogue(`${base}catalogue.json`);
        if (data) return { ...data, assetBase: base };
      }
    }
  } catch {
    /* fall through to the Pages copy */
  }
  try {
    const base = `${BASE}${LIVE_DIR}/`;
    const data = await readCatalogue(`${base}catalogue.json?t=${Date.now()}`);
    return data ? { ...data, assetBase: base } : null;
  } catch {
    return null; // not published yet, or offline
  }
}

/** Replace the browser's catalogue with the published one. */
export async function applyLiveCatalogue(live) {
  const base = live.assetBase || `${BASE}${LIVE_DIR}/`;
  const images = (live.images || [])
    .filter((i) => i?.id && i.path)
    .map((i) => ({ id: i.id, name: i.name || '', type: i.type || '', url: `${base}${i.path}`, createdAt: i.createdAt }));
  clearImageCache();
  await clearAllStores();
  await db.putMany(STORES.categories, (live.categories || []).filter((c) => c?.id));
  await db.putMany(STORES.products, live.products.filter((p) => p?.id));
  await db.putMany(STORES.images, images);
  saveSettings({ ...DEFAULT_SETTINGS, ...(live.settings || {}) });
  // The published catalogue is final — none of the demo-data upgrades should touch it.
  ['wc_seeded_v1', 'wc_sample_photos_v1', 'wc_demo_pricing_v1', 'wc_demo_marketplaces_v1', 'wc_brand_v2'].forEach((k) =>
    localStorage.setItem(k, '1'),
  );
  localStorage.setItem(VERSION_KEY, live.publishedAt);
  localStorage.removeItem(DIRTY_KEY);
}

/**
 * Start-up sync: load the newest published catalogue, unless this browser has edits that were
 * not published yet (those are never thrown away automatically).
 * Returns 'applied' | 'current' | 'kept-local' | 'none'.
 */
export async function syncFromLive() {
  const live = await fetchLiveCatalogue();
  if (!live) return { state: 'none' };
  if (live.publishedAt === loadedLiveVersion()) return { state: 'current', live };
  if (hasUnpublishedChanges()) return { state: 'kept-local', live };
  await applyLiveCatalogue(live);
  return { state: 'applied', live };
}

// ---------------------------------------------------------------- publishing

const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg' };

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

function githubError(status, message) {
  if (status === 401) return 'GitHub rejected the access token. Check that it is correct and has not expired.';
  if (status === 403) return `GitHub refused access (${message || 'forbidden'}). The token needs “repo” access to this repository.`;
  if (status === 404) return 'Repository or branch not found. Check the owner, repository and branch names — and that the token can access it.';
  if (status === 409 || status === 422) return `GitHub could not save the update (${message || 'conflict'}). Please try again.`;
  return message || `GitHub error ${status}`;
}

/**
 * Commit the current catalogue to GitHub in a single commit.
 * onProgress receives short status strings.
 */
export async function publishToGitHub(config = loadPublishConfig(), onProgress = () => {}) {
  const { owner, repo, branch, token } = config;
  if (!token) throw new Error('Add your GitHub access token first.');
  if (!owner || !repo || !branch) throw new Error('Repository details are incomplete.');

  const api = async (path, { method = 'GET', body } = {}) => {
    let res;
    try {
      res = await fetch(`https://api.github.com/repos/${owner}/${repo}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token.trim()}`,
          Accept: 'application/vnd.github+json',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new Error('Could not reach GitHub. Check your internet connection.');
    }
    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(githubError(res.status, json?.message));
    return json;
  };

  onProgress('Connecting to GitHub…');
  const ref = await api(`/git/ref/heads/${encodeURIComponent(branch)}`);
  const parentSha = ref.object.sha;
  const parent = await api(`/git/commits/${parentSha}`);
  const tree = await api(`/git/trees/${parent.tree.sha}?recursive=1`);
  const prefix = `${LIVE_DIR}/images/`;
  const existing = new Set(tree.tree.filter((t) => t.type === 'blob' && t.path.startsWith(prefix)).map((t) => t.path));

  onProgress('Collecting products and photos…');
  const [products, categories, allImages] = await Promise.all([
    db.getAll(STORES.products),
    db.getAll(STORES.categories),
    db.getAll(STORES.images),
  ]);
  const settings = loadSettings();
  // Only publish images that are actually used somewhere.
  const usedText = JSON.stringify([products, categories, settings]);
  const images = allImages.filter((img) => img?.id && usedText.includes(`"${img.id}"`));

  const entries = [];
  const published = [];
  const keep = new Set();
  let uploaded = 0;
  for (const img of images) {
    const type = img.type || img.blob?.type || 'image/jpeg';
    const file = `images/${img.id}.${EXT[type] || 'jpg'}`;
    const path = `${LIVE_DIR}/${file}`;
    keep.add(path);
    published.push({ id: img.id, name: img.name || '', type, path: file, createdAt: img.createdAt });
    if (existing.has(path)) continue; // image ids never change content, so it is already online
    const blob = await recordBlob(img);
    if (!blob) throw new Error(`Photo "${img.name || img.id}" could not be read from this browser.`);
    uploaded += 1;
    onProgress(`Uploading photo ${uploaded}…`);
    const created = await api('/git/blobs', { method: 'POST', body: { content: await blobToBase64(blob), encoding: 'base64' } });
    entries.push({ path, mode: '100644', type: 'blob', sha: created.sha });
  }
  // Remove photos that are no longer used.
  for (const path of existing) {
    if (!keep.has(path)) entries.push({ path, mode: '100644', type: 'blob', sha: null });
  }

  const publishedAt = new Date().toISOString();
  const catalogue = { app: 'wooden-catalogue', version: 2, publishedAt, settings, categories, products, images: published };
  entries.push({ path: `${LIVE_DIR}/catalogue.json`, mode: '100644', type: 'blob', content: JSON.stringify(catalogue) });

  onProgress('Saving to the website…');
  const newTree = await api('/git/trees', { method: 'POST', body: { base_tree: parent.tree.sha, tree: entries } });
  const commit = await api('/git/commits', {
    method: 'POST',
    body: { message: `Update catalogue (${products.length} products, ${published.length} photos)`, tree: newTree.sha, parents: [parentSha] },
  });
  await api(`/git/refs/heads/${encodeURIComponent(branch)}`, { method: 'PATCH', body: { sha: commit.sha } });

  localStorage.setItem(VERSION_KEY, publishedAt);
  localStorage.setItem(PUBLISHED_AT_KEY, publishedAt);
  localStorage.removeItem(DIRTY_KEY);
  return { products: products.length, categories: categories.length, photos: published.length, uploaded, publishedAt };
}
