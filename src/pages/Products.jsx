import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, SlidersHorizontal, X, SearchX } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import PageHeader from './PageHeader';
import { compareSku, cx } from '../utils/helpers';

const SORTS = {
  code: { label: 'Product code', fn: compareSku },
  newest: { label: 'Newest first', fn: (a, b) => (b.createdAt || '').localeCompare(a.createdAt || '') },
  oldest: { label: 'Oldest first', fn: (a, b) => (a.createdAt || '').localeCompare(b.createdAt || '') },
  az: { label: 'Name: A → Z', fn: (a, b) => a.name.localeCompare(b.name) },
  za: { label: 'Name: Z → A', fn: (a, b) => b.name.localeCompare(a.name) },
};

const VIEW_KEY = 'wc_view_mode';
const readView = () => {
  try { return localStorage.getItem(VIEW_KEY) === 'list' && !window.matchMedia('(max-width: 639px)').matches ? 'list' : 'grid'; } catch { return 'grid'; }
};

const selectCls = 'h-11 w-full cursor-pointer rounded-full border border-walnut-200 bg-white px-4 text-sm text-charcoal focus:border-walnut-400 focus:outline-none focus:ring-2 focus:ring-walnut-200';

export default function Products() {
  const { publicProducts, activeCategories, settings } = useCatalogue();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState(readView);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const pageSize = Number(settings.productsPerPage) || 9;
  const [visible, setVisible] = useState(pageSize);

  const q = params.get('q') || '';
  const categorySlug = params.get('category') || '';
  const wood = params.get('wood') || '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'code';
  const customOnly = params.get('custom') === '1';

  const activeCategory = activeCategories.find((c) => c.slug === categorySlug);
  usePageTitle(activeCategory?.name || 'Products');

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const woodTypes = useMemo(
    () => [...new Set(publicProducts.map((p) => p.woodType).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [publicProducts],
  );

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return publicProducts
      .filter((p) => {
        if (activeCategory && p.categoryId !== activeCategory.id) return false;
        if (categorySlug && !activeCategory) return false;
        if (wood && p.woodType !== wood) return false;
        if (customOnly && !p.customisable) return false;
        if (term) {
          const hay = `${p.name} ${p.sku} ${p.shortDescription} ${p.woodType}`.toLowerCase();
          if (!term.split(/\s+/).every((t) => hay.includes(t))) return false;
        }
        return true;
      })
      .sort(SORTS[sort].fn);
  }, [publicProducts, q, activeCategory, categorySlug, wood, customOnly, sort]);

  useEffect(() => setVisible(pageSize), [q, categorySlug, wood, sort, customOnly, pageSize]);

  const changeView = (v) => {
    setView(v);
    try { localStorage.setItem(VIEW_KEY, v); } catch { /* ignore */ }
  };

  const activeFilterCount = [categorySlug, wood, customOnly, q].filter(Boolean).length;
  const clearAll = () => setParams(new URLSearchParams(sort !== 'code' ? { sort } : {}), { replace: true });
  const shown = results.slice(0, visible);

  return (
    <>
      <PageHeader
        title={activeCategory?.name || 'Our Products'}
        subtitle={activeCategory?.description || 'Browse the complete catalogue of handcrafted wooden products. Use search and filters to find exactly what you need.'}
        crumbs={activeCategory ? [{ label: 'Products', to: '/products' }, { label: activeCategory.name }] : [{ label: 'Products' }]}
      />

      <section className="container-x py-4 sm:py-12">
        {/* Toolbar */}
        <div className="flex items-center gap-2 sm:gap-3">
          <SearchBar value={q} onChange={(v) => setParam('q', v)} className="min-w-0 flex-1" />
          <div className="flex gap-2">
            <button
              onClick={() => setFiltersOpen((o) => !o)}
              aria-label="Filters"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-walnut-200 bg-white px-4 text-sm sm:px-5 font-semibold text-charcoal-light lg:hidden"
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal className="h-4 w-4" /> <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-walnut-700 px-1.5 text-[11px] text-cream-50">{activeFilterCount}</span>}
            </button>
            <div className="ml-auto hidden rounded-full border border-walnut-200 bg-white p-1 sm:flex" role="group" aria-label="View mode">
              {[['grid', LayoutGrid], ['list', List]].map(([v, Icon]) => (
                <button
                  key={v}
                  onClick={() => changeView(v)}
                  aria-label={`${v} view`}
                  aria-pressed={view === v}
                  className={cx('flex h-10 w-10 items-center justify-center rounded-full transition', view === v ? 'bg-walnut-700 text-cream-50' : 'text-charcoal-muted hover:text-walnut-700')}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={cx('mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4', filtersOpen ? 'grid' : 'hidden lg:grid')}>
          <select aria-label="Filter by category" value={activeCategory ? categorySlug : ''} onChange={(e) => setParam('category', e.target.value)} className={selectCls}>
            <option value="">All categories</option>
            {activeCategories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <select aria-label="Filter by wood type" value={wood} onChange={(e) => setParam('wood', e.target.value)} className={selectCls}>
            <option value="">All wood types</option>
            {woodTypes.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
          <select aria-label="Sort products" value={sort} onChange={(e) => setParam('sort', e.target.value === 'code' ? '' : e.target.value)} className={selectCls}>
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
          <label className="flex h-11 cursor-pointer items-center gap-3 rounded-full border border-walnut-200 bg-white px-4 text-sm text-charcoal-light">
            <input type="checkbox" checked={customOnly} onChange={(e) => setParam('custom', e.target.checked ? '1' : '')} className="h-4 w-4 accent-walnut-700" />
            Customisable only
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-walnut-100 pb-4">
          <p className="text-sm text-charcoal-muted">
            Showing <strong className="text-charcoal">{shown.length}</strong> of <strong className="text-charcoal">{results.length}</strong> products
            {q && <> for “<span className="text-walnut-700">{q}</span>”</>}
          </p>
          {activeFilterCount > 0 && (
            <button onClick={clearAll} className="inline-flex items-center gap-1.5 text-sm font-semibold text-walnut-700 hover:underline">
              <X className="h-4 w-4" /> Clear filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <EmptyState
            className="mt-10"
            icon={SearchX}
            title="No products found"
            message="Try a different search term or remove some filters."
            action={activeFilterCount > 0 && <Button variant="outline" onClick={clearAll}>Clear all filters</Button>}
          />
        ) : view === 'grid' ? (
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-7 sm:mt-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3">
            {shown.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="mt-10 flex flex-col gap-5">
            {shown.map((p) => <ProductCard key={p.id} product={p} view="list" />)}
          </div>
        )}

        {visible < results.length && (
          <div className="mt-14 flex flex-col items-center gap-3">
            <div className="h-1 w-48 overflow-hidden rounded-full bg-walnut-100">
              <div className="h-full bg-walnut-600 transition-all" style={{ width: `${(shown.length / results.length) * 100}%` }} />
            </div>
            <Button variant="outline" size="lg" onClick={() => setVisible((v) => v + pageSize)}>
              Load more products
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
