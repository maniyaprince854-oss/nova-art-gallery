import { db, STORES } from './database';
import { compareSku, uid } from '../utils/helpers';
import { deleteImages, duplicateImage } from './imageStorage';
import { EMPTY_DELIVERY, normalizeDelivery, normalizeTiers } from '../utils/pricing';
import { normalizeListings } from '../utils/marketplaces';

export const EMPTY_PRODUCT = {
  name: '', sku: '', categoryId: '', shortDescription: '', description: '',
  images: [], primaryImageId: '', woodType: '',
  dimensions: { length: '', width: '', height: '' },
  weight: '', finish: '', colours: [], price: null, moq: 1,
  customisable: false, featured: false, status: 'published', // new products show on the website by default
  priceTiers: [], delivery: EMPTY_DELIVERY, marketplaces: [],
};

/** Fill in missing fields so corrupted/partial records never crash the UI. */
export function normalizeProduct(p) {
  const colours = Array.isArray(p.colours)
    ? p.colours
    : typeof p.colours === 'string' && p.colours
      ? p.colours.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  const priceNum = Number(p.price);
  return {
    ...EMPTY_PRODUCT,
    ...p,
    images: Array.isArray(p.images) ? p.images.filter(Boolean) : [],
    colours,
    dimensions: { ...EMPTY_PRODUCT.dimensions, ...(p.dimensions || {}) },
    moq: Number(p.moq) || 1,
    price: p.price === '' || p.price === undefined || p.price === null || isNaN(priceNum) ? null : priceNum,
    status: p.status === 'published' ? 'published' : 'draft',
    featured: !!p.featured,
    customisable: !!p.customisable,
    priceTiers: normalizeTiers(p.priceTiers),
    delivery: normalizeDelivery(p.delivery),
    marketplaces: normalizeListings(p.marketplaces),
  };
}

export async function getProducts() {
  const all = await db.getAll(STORES.products);
  return all
    .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
    .map(normalizeProduct)
    .sort(compareSku); // product-code order everywhere by default
}

export async function saveProduct(data) {
  const now = new Date().toISOString();
  const existing = data.id ? await db.get(STORES.products, data.id) : null;
  const product = normalizeProduct({
    ...data,
    id: data.id || uid('prd'),
    name: data.name.trim(),
    sku: data.sku.trim().toUpperCase(),
    createdAt: existing?.createdAt || data.createdAt || now,
    updatedAt: now,
  });
  if (!product.images.includes(product.primaryImageId)) {
    product.primaryImageId = product.images[0] || '';
  }
  if (existing) {
    const removed = (existing.images || []).filter((id) => !product.images.includes(id));
    await deleteImages(removed);
  }
  await db.put(STORES.products, product);
  return product;
}

export async function updateProductFields(id, fields) {
  const existing = await db.get(STORES.products, id);
  if (!existing) throw new Error('Product not found');
  const product = { ...existing, ...fields, updatedAt: new Date().toISOString() };
  await db.put(STORES.products, product);
  return product;
}

export async function deleteProduct(id) {
  const existing = await db.get(STORES.products, id);
  if (existing) await deleteImages(existing.images);
  await db.delete(STORES.products, id);
}

export async function duplicateProduct(product, newSku) {
  const idMap = {};
  const images = [];
  for (const imgId of product.images) {
    const copy = await duplicateImage(imgId);
    if (copy) { images.push(copy); idMap[imgId] = copy; }
  }
  const now = new Date().toISOString();
  const clone = normalizeProduct({
    ...product,
    id: uid('prd'),
    name: `${product.name} (Copy)`,
    sku: newSku,
    images,
    primaryImageId: idMap[product.primaryImageId] || images[0] || '',
    featured: false,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
  });
  await db.put(STORES.products, clone);
  return clone;
}

export const putProducts = (list) => db.putMany(STORES.products, list);
