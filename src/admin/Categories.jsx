import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, FolderTree, Pencil, Plus, Trash2, ExternalLink, AlertTriangle } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import useDraftImages from '../hooks/useDraftImages';
import StoredImage from '../components/StoredImage';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { Badge, EmptyState } from '../components/ui/Feedback';
import { Field, Input, Select, Textarea, Toggle } from '../components/ui/Form';
import SingleImageUpload from './components/SingleImageUpload';
import { slugify } from '../utils/helpers';
import { IMAGE_PRESETS } from '../utils/imageProcessing';

function CategoryForm({ initial, onClose }) {
  const { categories, saveCategory } = useCatalogue();
  const toast = useToast();
  const drafts = useDraftImages();
  const isEdit = !!initial?.id;
  const [form, setForm] = useState(() => ({
    name: '', slug: '', description: '', imageId: '', status: 'active',
    displayOrder: categories.length + 1,
    ...initial,
  }));
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v, ...(k === 'name' && !slugTouched ? { slug: slugify(v) } : {}) }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    const slug = slugify(form.slug || form.name);
    if (!form.name.trim()) errs.name = 'Category name is required';
    else if (categories.some((c) => c.id !== form.id && c.name.trim().toLowerCase() === form.name.trim().toLowerCase())) errs.name = 'A category with this name already exists';
    if (!slug) errs.slug = 'Slug is required';
    else if (categories.some((c) => c.id !== form.id && c.slug === slug)) errs.slug = 'This slug is already in use';
    if (!Number.isInteger(Number(form.displayOrder)) || Number(form.displayOrder) < 0) errs.displayOrder = 'Enter a whole number';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      await saveCategory({ ...form, slug });
      drafts.commit();
      toast.success(isEdit ? 'Category updated' : 'Category created');
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Replacing an unsaved upload discards it immediately.
  const changeImage = (id) => {
    if (form.imageId && form.imageId !== initial?.imageId) drafts.discard(form.imageId);
    if (id) drafts.track(id);
    set('imageId', id);
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="space-y-5 p-6">
        <Field label="Cover image">
          <SingleImageUpload value={form.imageId} onChange={changeImage} preset={IMAGE_PRESETS.category} label="Upload category cover" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category name" required error={errors.name} htmlFor="c-name">
            <Input id="c-name" autoFocus value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} placeholder="e.g. Wooden Furniture" />
          </Field>
          <Field label="Slug" required error={errors.slug} hint={`URL: /category/${slugify(form.slug) || '…'}`} htmlFor="c-slug">
            <Input id="c-slug" value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value); }} onBlur={() => set('slug', slugify(form.slug))} error={errors.slug} className="font-mono" />
          </Field>
        </div>
        <Field label="Description" htmlFor="c-desc">
          <Textarea id="c-desc" rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Display order" error={errors.displayOrder} hint="Lower numbers appear first" htmlFor="c-order">
            <Input id="c-order" type="number" min="0" step="1" value={form.displayOrder} onChange={(e) => set('displayOrder', e.target.value)} error={errors.displayOrder} />
          </Field>
          <Field label="Status">
            <Toggle id="c-status" label={form.status === 'active' ? 'Active' : 'Inactive'} description="Inactive categories and their products are hidden from the website" checked={form.status === 'active'} onChange={(v) => set('status', v ? 'active' : 'inactive')} />
          </Field>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-walnut-100 bg-cream-50 px-6 py-4 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={saving}>{isEdit ? 'Save changes' : 'Create category'}</Button>
      </div>
    </form>
  );
}

function DeleteBlocked({ category, count, onClose }) {
  const { categories, products, moveProducts } = useCatalogue();
  const toast = useToast();
  const others = categories.filter((c) => c.id !== category.id);
  const [target, setTarget] = useState(others[0]?.id || '');
  const [busy, setBusy] = useState(false);

  const reassign = async () => {
    if (!target) return;
    setBusy(true);
    try {
      const ids = products.filter((p) => p.categoryId === category.id).map((p) => p.id);
      await moveProducts(ids, target);
      toast.success(`${ids.length} product(s) moved to ${others.find((c) => c.id === target)?.name}`);
      onClose();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600"><AlertTriangle className="h-5 w-5" /></span>
        <div>
          <h3 className="font-display text-2xl font-semibold">Category is not empty</h3>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
            <strong className="text-charcoal">{category.name}</strong> contains <strong className="text-charcoal">{count} product{count > 1 ? 's' : ''}</strong>.
            To protect your data, reassign or delete these products before deleting the category.
          </p>
        </div>
      </div>
      {others.length > 0 ? (
        <div className="mt-6 rounded-xl border border-walnut-100 bg-cream-50 p-4">
          <Field label={`Move all ${count} product(s) to`} htmlFor="reassign">
            <Select id="reassign" value={target} onChange={(e) => setTarget(e.target.value)}>
              {others.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Button className="mt-3 w-full" onClick={reassign} loading={busy}>Move products</Button>
          <p className="mt-2 text-xs text-charcoal-muted">After moving, you can delete the empty category.</p>
        </div>
      ) : (
        <p className="mt-4 text-sm text-charcoal-muted">Create another category to move the products into, or delete the products.</p>
      )}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>Close</Button>
        <Button variant="outline" to={`/admin/products?category=${category.id}`}>View products</Button>
      </div>
    </div>
  );
}

export default function AdminCategories() {
  usePageTitle('Manage Categories');
  const { categories, countByCategory, deleteCategory, reorderCategories, toggleCategoryStatus } = useCatalogue();
  const toast = useToast();
  const confirm = useConfirm();
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState(null); // null | {} | category
  const [blocked, setBlocked] = useState(null);

  useEffect(() => {
    if (params.get('new') === '1') {
      setEditing({});
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const move = async (index, dir) => {
    const ids = categories.map((c) => c.id);
    const j = index + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[index], ids[j]] = [ids[j], ids[index]];
    try {
      await reorderCategories(ids);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const onDelete = async (c) => {
    const count = countByCategory[c.id] || 0;
    if (count > 0) {
      setBlocked({ category: c, count });
      return;
    }
    const ok = await confirm({ title: 'Delete category?', message: `“${c.name}” will be permanently deleted.`, confirmText: 'Delete', danger: true });
    if (!ok) return;
    try {
      await deleteCategory(c.id);
      toast.success('Category deleted');
    } catch (e) {
      toast.error(e.message);
    }
  };

  const toggle = async (c) => {
    try {
      await toggleCategoryStatus(c);
      toast.success(c.status === 'active' ? `${c.name} deactivated — hidden from website` : `${c.name} activated`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-3xl font-semibold">Categories</h2>
          <p className="text-sm text-charcoal-muted">Organise products into collections. Use the arrows to change display order.</p>
        </div>
        <Button icon={Plus} onClick={() => setEditing({})}>Add category</Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState icon={FolderTree} title="No categories yet" message="Create your first category to start adding products." action={<Button icon={Plus} onClick={() => setEditing({})}>Add category</Button>} />
      ) : (
        <ul className="space-y-3">
          {categories.map((c, i) => (
            <li key={c.id} className="flex flex-col gap-4 rounded-2xl border border-walnut-100 bg-white p-4 shadow-soft sm:flex-row sm:items-center">
              <div className="flex items-center gap-4 sm:flex-1">
                <div className="flex flex-col">
                  <button className="icon-btn h-7 w-7" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                  <button className="icon-btn h-7 w-7" disabled={i === categories.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                </div>
                <StoredImage size="thumb" id={c.imageId} alt="" className="h-16 w-24 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-charcoal">{c.name}</h3>
                    <Badge tone={c.status === 'active' ? 'success' : 'muted'}>{c.status === 'active' ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-charcoal-muted">/{c.slug} · order {c.displayOrder}</p>
                  {c.description && <p className="mt-1 line-clamp-1 text-sm text-charcoal-muted">{c.description}</p>}
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-walnut-100 pt-3 sm:border-0 sm:pt-0">
                <Link to={`/admin/products?category=${c.id}`} className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-walnut-800 hover:bg-cream-200">
                  {countByCategory[c.id] || 0} products
                </Link>
                <div className="flex items-center gap-1">
                  <label className="relative mr-1 inline-flex cursor-pointer items-center" title={c.status === 'active' ? 'Deactivate' : 'Activate'}>
                    <input type="checkbox" className="peer sr-only" checked={c.status === 'active'} onChange={() => toggle(c)} aria-label="Active" />
                    <span className="h-5 w-9 rounded-full bg-stone-300 transition peer-checked:bg-walnut-600" />
                    <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
                  </label>
                  <a href={`/category/${c.slug}`} target="_blank" rel="noreferrer" className="icon-btn" title="View on website"><ExternalLink className="h-[18px] w-[18px]" /></a>
                  <button className="icon-btn" onClick={() => setEditing(c)} title="Edit" aria-label="Edit"><Pencil className="h-[18px] w-[18px]" /></button>
                  <button className="icon-btn hover:!bg-red-50 hover:!text-red-600" onClick={() => onDelete(c)} title="Delete" aria-label="Delete"><Trash2 className="h-[18px] w-[18px]" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit category' : 'New category'} size="lg">
        {editing && <CategoryForm key={editing.id || 'new'} initial={editing} onClose={() => setEditing(null)} />}
      </Modal>
      <Modal open={!!blocked} onClose={() => setBlocked(null)} size="sm">
        {blocked && <DeleteBlocked {...blocked} onClose={() => setBlocked(null)} />}
      </Modal>
    </div>
  );
}
