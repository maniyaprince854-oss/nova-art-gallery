import { db, STORES } from './database';
import { uid } from '../utils/helpers';

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
export const MAX_UPLOAD_MB = 15;

const urlCache = new Map(); // id -> objectURL (or website URL)
const srcCache = new Map(); // `${id}|${size}` -> { src, fallback }

export function validateImageFile(file) {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return `"${file.name}" is not a supported format. Use JPG, PNG, WEBP, GIF or SVG.`;
  }
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return `"${file.name}" is larger than ${MAX_UPLOAD_MB} MB.`;
  }
  return null;
}

/** Resize + re-encode raster images to keep storage small. SVG/GIF are kept as-is. */
export async function compressImage(file, { maxSize = 1600, quality = 0.82 } = {}) {
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return file;
  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const keepAlpha = file.type === 'image/png';
  if (!keepAlpha) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(bitmap, 0, 0, w, h);
  if (bitmap.close) bitmap.close();
  const type = keepAlpha ? 'image/webp' : 'image/jpeg';
  const blob = await new Promise((res) => canvas.toBlob(res, type, quality));
  if (!blob) return file;
  return blob.size < file.size ? blob : file;
}

function loadBitmap(file) {
  if ('createImageBitmap' in window) return createImageBitmap(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read image')); };
    img.src = url;
  });
}

export async function saveImage(blob, name = '') {
  const record = { id: uid('img'), blob, type: blob.type, name, size: blob.size, createdAt: new Date().toISOString() };
  await db.put(STORES.images, record);
  return record.id;
}

/** Validate, compress and save an uploaded File. Returns image id. */
export async function uploadImage(file, opts) {
  const err = validateImageFile(file);
  if (err) throw new Error(err);
  const compressed = await compressImage(file, opts);
  return saveImage(compressed, file.name);
}

export async function getImageUrl(id) {
  if (!id) return null;
  if (urlCache.has(id)) return urlCache.get(id);
  const rec = await db.get(STORES.images, id);
  if (!rec) return null;
  // Published (live) images are plain files on the website; local uploads are blobs.
  if (!rec.blob) {
    if (!rec.url) return null;
    urlCache.set(id, rec.url);
    return rec.url;
  }
  const url = URL.createObjectURL(rec.blob);
  urlCache.set(id, url);
  return url;
}

/**
 * Where to load an image from. size 'thumb' = small copy for cards and lists (if one exists).
 * Returns { src, fallback } — fallback is tried when src fails (e.g. a photo published seconds
 * ago that the website's fast servers have not picked up yet).
 */
export async function getImageSources(id, size = 'full') {
  if (!id) return null;
  const key = `${id}|${size}`;
  if (srcCache.has(key)) return srcCache.get(key);
  const rec = await db.get(STORES.images, id);
  if (!rec) return null;
  let out;
  if (rec.blob) {
    out = { src: await getImageUrl(id), fallback: null };
  } else {
    const useThumb = size === 'thumb' && rec.thumbUrl;
    const src = useThumb ? rec.thumbUrl : rec.url;
    if (!src) return null;
    const fallback = (useThumb ? rec.thumbFallbackUrl : rec.fallbackUrl) || (useThumb ? rec.url : null);
    out = { src, fallback: fallback && fallback !== src ? fallback : null };
  }
  srcCache.set(key, out);
  return out;
}

export async function getImageBlob(id) {
  const rec = id ? await db.get(STORES.images, id) : null;
  return recordBlob(rec);
}

/** Blob for an image record — fetched from the website when it was loaded from the live catalogue. */
export async function recordBlob(rec) {
  if (!rec) return null;
  if (rec.blob) return rec.blob;
  for (const url of [rec.url, rec.fallbackUrl].filter(Boolean)) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const blob = await res.blob();
        if (!blob.type.startsWith('text/')) return blob;
      }
    } catch {
      /* try the next address */
    }
  }
  return null;
}

/** Small copy (max 640 px) of a photo for cards and lists. Returns null for SVG/GIF. */
export async function makeThumbnail(blob, { maxSize = 640, quality = 0.78 } = {}) {
  if (!blob || /svg|gif/.test(blob.type)) return null;
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  let out = await new Promise((res) => canvas.toBlob(res, 'image/webp', quality));
  if (!out || out.type !== 'image/webp') out = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality));
  return out;
}

export async function deleteImages(ids) {
  const list = (ids || []).filter(Boolean);
  if (!list.length) return;
  list.forEach((id) => {
    const u = urlCache.get(id);
    if (u?.startsWith('blob:')) URL.revokeObjectURL(u);
    urlCache.delete(id);
    srcCache.delete(`${id}|full`);
    srcCache.delete(`${id}|thumb`);
  });
  await db.deleteMany(STORES.images, list);
}

export async function duplicateImage(id) {
  const rec = await db.get(STORES.images, id);
  const blob = await recordBlob(rec);
  return blob ? saveImage(blob, rec.name) : null;
}

export function clearImageCache() {
  urlCache.forEach((u) => u.startsWith('blob:') && URL.revokeObjectURL(u));
  urlCache.clear();
  srcCache.clear();
}

export const getAllImages = () => db.getAll(STORES.images);
export const putImages = (records) => db.putMany(STORES.images, records);
