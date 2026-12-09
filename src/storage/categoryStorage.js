import { db, STORES } from './database';
import { uid, slugify } from '../utils/helpers';
import { deleteImages } from './imageStorage';

const isValidCategory = (c) => c && typeof c.id === 'string' && typeof c.name === 'string';

export async function getCategories() {
  const all = await db.getAll(STORES.categories);
  return all.filter(isValidCategory).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export async function saveCategory(data) {
  const now = new Date().toISOString();
  const existing = data.id ? await db.get(STORES.categories, data.id) : null;
  const category = {
    id: data.id || uid('cat'),
    name: data.name.trim(),
    slug: slugify(data.slug || data.name),
    description: data.description || '',
    imageId: data.imageId || '',
    displayOrder: Number(data.displayOrder) || 0,
    status: data.status === 'inactive' ? 'inactive' : 'active',
    createdAt: existing?.createdAt || data.createdAt || now,
    updatedAt: now,
  };
  if (existing?.imageId && existing.imageId !== category.imageId) {
    await deleteImages([existing.imageId]);
  }
  await db.put(STORES.categories, category);
  return category;
}

export async function deleteCategory(id, productCount) {
  if (productCount > 0) {
    throw new Error('This category still contains products. Reassign or delete them first.');
  }
  const existing = await db.get(STORES.categories, id);
  if (existing?.imageId) await deleteImages([existing.imageId]);
  await db.delete(STORES.categories, id);
}

export async function reorderCategories(orderedIds) {
  const all = await db.getAll(STORES.categories);
  const map = new Map(all.map((c) => [c.id, c]));
  const updated = orderedIds
    .map((id, i) => (map.has(id) ? { ...map.get(id), displayOrder: i + 1 } : null))
    .filter(Boolean);
  await db.putMany(STORES.categories, updated);
}
