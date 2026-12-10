import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, Eye, Pencil, Plus, Star, Trash2, ChevronLeft, ChevronRight, Package, X } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import StoredImage from '../components/StoredImage';
import SearchBar from '../components/SearchBar';
import Button from '../components/ui/Button';
import { Badge, EmptyState } from '../components/ui/Feedback';
import { Select } from '../components/ui/Form';
import { cx, formatDate } from '../utils/helpers';

const PAGE_SIZE = 12;

function StatusPill({ product, onToggle }) {
  const published = product.status === 'published';
  return (
    <button
      onClick={onToggle}
      title={published ? 'Click to unpublish' : 'Click to publish'}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition',
        published ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100' : 'bg-stone-100 text-stone-600 ring-stone-200 hover:bg-stone-200',
      )}
    >
      <span className={cx('h-1.5 w-1.5 rounded-full', published ? 'bg-emerald-500' : 'bg-stone-400')} />
      {published ? 'Published' : 'Draft'}
    </button>
  );
}

function FeaturedStar({ product, onToggle }) {
  return (
    <button onClick={onToggle} className={cx('icon-btn', product.featured && '!text-amber-500')} title={product.featured ? 'Remove from featured' : 'Mark as featured'} aria-label="Toggle featured">
      <Star className={cx('h-[18px] w-[18px]', product.featured && 'fill-current')} />
    </button>
  );
}

export default function AdminProducts() {
  usePageTitle('Manage Products');
  const { products, categories, categoryById, toggleFeatured, togglePublished, deleteProduct, duplicateProduct } = useCatalogue();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [page, setPage] = useState(1);

  const q = params.get('q') || '';
  const cat = params.get('category') || '';
  const status = params.get('status') || '';
  const featured = params.get('featured') === '1';

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products.filter((p) => {
      if (cat && p.categoryId !== cat) return false;
      if (status && p.status !== status) return false;
      if (featured && !p.featured) return false;
      if (term && !`${p.name} ${p.sku}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [products, q, cat, status, featured]);

  useEffect(() => setPage(1), [q, cat, status, featured]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const hasFilters = q || cat || status || featured;

  const run = async (fn, success) => {
    try {
      await fn();
      if (success) toast.success(success);
    } catch (e) {
      toast.error(e.message || 'Something went wrong');
    }
  };

  const onDelete = async (p) => {
    const ok = await confirm({
      title: 'Delete product?',
      message: `“${p.name}” (${p.sku}) and its ${p.images.length} image(s) will be permanently removed. This cannot be undone.`,
      confirmText: 'Delete product',
      danger: true,
    });
    if (ok) run(() => deleteProduct(p.id), 'Product deleted');
  };

  const onDuplicate = (p) =>
    run(async () => {
      const copy = await duplicateProduct(p);
      toast.success(`Duplicated as ${copy.sku} (draft)`);
      navigate(`/admin/products/${copy.id}/edit`);
    });

  const actions = (p) => (
    <div className="flex items-center justify-end">
      <a href={`/products/${p.id}?preview=1`} target="_blank" rel="noreferrer" className="icon-btn" title="Preview" aria-label="Preview"><Eye className="h-[18px] w-[18px]" /></a>
      <Link to={`/admin/products/${p.id}/edit`} className="icon-btn" title="Edit" aria-label="Edit"><Pencil className="h-[18px] w-[18px]" /></Link>
      <button onClick={() => onDuplicate(p)} className="icon-btn" title="Duplicate" aria-label="Duplicate"><Copy className="h-[18px] w-[18px]" /></button>
      <button onClick={() => onDelete(p)} className="icon-btn hover:!bg-red-50 hover:!text-red-600" title="Delete" aria-label="Delete"><Trash2 className="h-[18px] w-[18px]" /></button>
    </div>
  );

  const toggleFeat = (p) => run(() => toggleFeatured(p), p.featured ? 'Removed from featured' : 'Marked as featured');
  const togglePub = (p) => run(() => togglePublished(p), p.status === 'published' ? 'Product unpublished (now draft)' : 'Product published');

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-3xl font-semibold">Products</h2>
          <p className="text-sm text-charcoal-muted">{products.length} total · {filtered.length} shown</p>
        </div>
        <Button to="/admin/products/new" icon={Plus}>Add product</Button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-walnut-100 bg-white p-4 shadow-soft md:grid-cols-[1fr_auto_auto_auto]">
        <SearchBar value={q} onChange={(v) => setParam('q', v)} placeholder="Search name or SKU…" />
        <Select aria-label="Filter category" value={cat} onChange={(e) => setParam('category', e.target.value)} className="h-12 md:w-52">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select aria-label="Filter status" value={status} onChange={(e) => setParam('status', e.target.value)} className="h-12 md:w-40">
          <option value="">Any status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </Select>
        <label className="flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-walnut-200 px-4 text-sm font-medium text-charcoal-light">
          <input type="checkbox" checked={featured} onChange={(e) => setParam('featured', e.target.checked ? '1' : '')} className="h-4 w-4 accent-walnut-700" />
          Featured only
        </label>
      </div>
      {hasFilters && (
        <button onClick={() => setParams({}, { replace: true })} className="inline-flex items-center gap-1 text-sm font-semibold text-walnut-700 hover:underline">
          <X className="h-4 w-4" /> Clear filters
        </button>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title={products.length ? 'No matching products' : 'No products yet'}
          message={products.length ? 'Try adjusting the search or filters.' : 'Create your first product to populate the catalogue.'}
          action={products.length ? <Button variant="outline" onClick={() => setParams({})}>Clear filters</Button> : <Button to="/admin/products/new" icon={Plus}>Add product</Button>}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-walnut-100 bg-white shadow-soft lg:block">
            <table className="w-full">
              <thead className="border-b border-walnut-100 bg-cream-50">
                <tr>
                  <th className="admin-th">Product</th>
                  <th className="admin-th">Code</th>
                  <th className="admin-th">Category</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th text-center">Featured</th>
                  <th className="admin-th">Created</th>
                  <th className="admin-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-walnut-100">
                {rows.map((p) => (
                  <tr key={p.id} className="transition hover:bg-cream-50/60">
                    <td className="admin-td">
                      <Link to={`/admin/products/${p.id}/edit`} className="flex items-center gap-3">
                        <StoredImage size="thumb" id={p.primaryImageId} alt="" className="h-12 w-12 shrink-0 rounded-lg" />
                        <span className="max-w-[240px] truncate font-semibold text-charcoal hover:text-walnut-700">{p.name}</span>
                      </Link>
                    </td>
                    <td className="admin-td font-mono text-xs">{p.sku}</td>
                    <td className="admin-td text-charcoal-light">{categoryById[p.categoryId]?.name || <span className="text-red-500">Missing</span>}</td>
                    <td className="admin-td"><StatusPill product={p} onToggle={() => togglePub(p)} /></td>
                    <td className="admin-td text-center"><FeaturedStar product={p} onToggle={() => toggleFeat(p)} /></td>
                    <td className="admin-td whitespace-nowrap text-charcoal-muted">{formatDate(p.createdAt)}</td>
                    <td className="admin-td">{actions(p)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 lg:hidden">
            {rows.map((p) => (
              <li key={p.id} className="rounded-2xl border border-walnut-100 bg-white p-4 shadow-soft">
                <div className="flex gap-3">
                  <StoredImage size="thumb" id={p.primaryImageId} alt="" className="h-20 w-20 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/products/${p.id}/edit`} className="line-clamp-2 font-semibold text-charcoal">{p.name}</Link>
                    <p className="mt-0.5 text-xs text-charcoal-muted"><span className="font-mono">{p.sku}</span> · {categoryById[p.categoryId]?.name || 'Missing category'}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <StatusPill product={p} onToggle={() => togglePub(p)} />
                      {p.featured && <Badge tone="warning"><Star className="h-3 w-3 fill-current" /> Featured</Badge>}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-walnut-100 pt-2">
                  <div className="flex items-center gap-1 text-xs text-charcoal-muted"><FeaturedStar product={p} onToggle={() => toggleFeat(p)} />{formatDate(p.createdAt)}</div>
                  {actions(p)}
                </div>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-charcoal-muted">Page {current} of {pages}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" icon={ChevronLeft} disabled={current === 1} onClick={() => setPage(current - 1)}>Prev</Button>
                <Button size="sm" variant="outline" disabled={current === pages} onClick={() => setPage(current + 1)}>Next <ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
