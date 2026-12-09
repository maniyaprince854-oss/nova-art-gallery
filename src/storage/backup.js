import { db, STORES, clearAllStores } from './database';
import { getAllImages, putImages, clearImageCache, recordBlob } from './imageStorage';
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from './settingsStorage';

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function exportBackup() {
  const [products, categories, images] = await Promise.all([
    db.getAll(STORES.products),
    db.getAll(STORES.categories),
    getAllImages(),
  ]);
  const serialImages = [];
  for (const img of images) {
    const blob = await recordBlob(img);
    if (!blob) continue;
    serialImages.push({ id: img.id, name: img.name, type: blob.type || img.type, createdAt: img.createdAt, data: await blobToDataUrl(blob) });
  }
  const payload = {
    app: 'wooden-catalogue',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: loadSettings(),
    categories,
    products,
    images: serialImages,
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `catalogue-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return { products: products.length, categories: categories.length, images: serialImages.length };
}

export async function importBackup(file) {
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }
  if (!data || data.app !== 'wooden-catalogue' || !Array.isArray(data.products) || !Array.isArray(data.categories)) {
    throw new Error('This file is not a valid catalogue backup.');
  }
  // Decode everything first so a bad file never wipes existing data.
  const images = [];
  for (const img of data.images || []) {
    if (!img?.id || !img?.data) continue;
    const blob = await dataUrlToBlob(img.data);
    images.push({ id: img.id, name: img.name || '', type: blob.type, size: blob.size, blob, createdAt: img.createdAt });
  }
  clearImageCache();
  await clearAllStores();
  await db.putMany(STORES.categories, data.categories.filter((c) => c?.id));
  await db.putMany(STORES.products, data.products.filter((p) => p?.id));
  await putImages(images);
  if (data.settings && typeof data.settings === 'object') saveSettings({ ...DEFAULT_SETTINGS, ...data.settings });
  return { products: data.products.length, categories: data.categories.length, images: images.length };
}
