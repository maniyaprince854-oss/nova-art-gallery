import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, LayoutGrid, List, SearchX, FolderX } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import StoredImage from '../components/StoredImage';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import CategoryCard from '../components/CategoryCard';
import { CategoryChip } from '../components/CategoryShowcase';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { compareSku, cx } from '../utils/helpers';

const SORTS = {
  code: { label: 'Product code', fn: compareSku },
  featured: { label: 'Featured first', fn: (a, b) => Number(b.featured) - Number(a.featured) || (b.createdAt || '').localeCompare(a.createdAt || '') },
  newest: { label: 'Newest first', fn: (a, b) => (b.createdAt || '').localeCompare(a.createdAt || '') },
  az: { label: 'Name: A → Z', fn: (a, b) => a.name.localeCompare(b.name) },
  za: { label: 'Name: Z → A', fn: (a, b) => b.name.localeCompare(a.name) },
};
const VIEW_KEY = 'wc_view_mode';
const readView = () => { try { return localStorage.getItem(VIEW_KEY) === 'list' && !window.matchMedia('(max-width: 639px)').matches ? 'list' : 'grid'; } catch { return 'grid'; } };
const selectCls = 'h-12 cursor-pointer rounded-full border border-walnut-200 bg-white px-4 text-sm text-charcoal focus:border-walnut-400 focus:outline-none focus:ring-2 focus:ring-walnut-200';

export default function CategoryProducts() {
  const { slug } = useParams();
  const { activeCategories, publicProducts, publicCountByCategory, settings } = useCatalogue();
  const category = activeCategories.find((c) => c.slug === slug);
  usePageTitle(category?.name || 'Collection not found');

  const [q, setQ] = useState('');
  const [wood, setWood] = useState('');
  const [sort, setSort] = useState('code');
  const [view, setView] = useState(readView);
  const pageSize = Number(settings.productsPerPage) || 9;
  const [visible, setVisible] = useState(pageSize);

  // Reset local filters when switching category
  useEffect(() => { setQ(''); setWood(''); setVisible(pageSize); }, [slug, pageSize]);
  useEffect(() => setVisible(pageSize), [q, wood, sort, pageSize]);

  const inCategory = useMemo(() => publicProducts.filter((p) => p.categoryId === category?.id), [publicProducts, category]);
  const woods = useMemo(() => [...new Set(inCategory.map((p) => p.woodType).filter(Boolean))].sort(), [inCategory]);
  const results = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return inCategory
      .filter((p) => (!wood || p.woodType === wood) && terms.every((t) => `${p.name} ${p.sku} ${p.shortDescription}`.toLowerCase().includes(t)))
      .sort(SORTS[sort].fn);
  }, [inCategory, q, wood, sort]);

  if (!category) {
    return (
      <div className="container-x py-24">
        <EmptyState icon={FolderX} title="Collection not found" message="This category may have been renamed or is no longer available." action={<Button to="/">See all collections</Button>} />
      </div>
    );
  }

  const changeView = (v) => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* ignore */ } };
  const shown = results.slice(0, visible);
  const others = activeCategories.filter((c) => c.id !== category.id).slice(0, 3);

  return (
    <>
      {/* Banner */}
      <section className="relative isolate overflow-hidden bg-walnut-900">
        <StoredImage key={category.id} id={category.imageId} alt="" className="absolute inset-0 -z-10 h-full w-full" imgClassName="animate-[fadeIn_.8s_ease_both]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-walnut-900/90 via-walnut-900/60 to-walnut-900/10" />
        <div className="container-x py-6 sm:py-16 lg:py-20">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-cream-100/70">
            <Link to="/" className="hover:text-cream-50">Collections</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-beige-light">{category.name}</span>
          </nav>
          <h1 key={category.id} className="reveal mt-2 max-w-2xl font-display text-[32px] font-semibold capitalize leading-[1.05] text-cream-50 sm:mt-4 sm:text-6xl">{category.name}</h1>
          {category.description && <p className="mt-2 line-clamp-2 max-w-xl text-sm leading-relaxed text-cream-100/80 sm:mt-4 sm:line-clamp-none sm:text-[15px]">{category.description}</p>}
          <p className="mt-3 inline-flex rounded-full bg-offwhite/15 px-3 py-1 sm:mt-6 sm:px-4 sm:py-1.5 text-xs font-bold uppercase tracking-wide text-cream-50 backdrop-blur">
            {inCategory.length} {inCategory.length === 1 ? 'Product' : 'Products'}
          </p>
        </div>
      </section>

      {/* Category switcher */}
      <div className="sticky top-16 z-30 border-b sm:top-20 border-walnut-100 bg-offwhite/90 backdrop-blur-md">
        <nav aria-label="Collections" className="container-x no-scrollbar flex gap-2 overflow-x-auto py-2 sm:py-3">
          {activeCategories.map((c) => (
            <CategoryChip key={c.id} category={c} to={`/category/${c.slug}`} imageId={c.imageId} active={c.id === category.id} />
          ))}
          <CategoryChip to="/products" label="All products" />
        </nav>
      </div>

      <section className="container-x py-4 sm:py-10">
        {/* Toolbar */}
        <div className="flex flex-col gap-2 sm:gap-3 md:flex-row md:items-center">
          <SearchBar value={q} onChange={setQ} placeholder={`Search in ${category.name}…`} className="flex-1" />
          <div className="flex gap-2">
            {woods.length > 1 && (
              <select aria-label="Filter by wood type" value={wood} onChange={(e) => setWood(e.target.value)} className={cx(selectCls, 'min-w-0 flex-1 md:w-44')}>
                <option value="">All woods</option>
                {woods.map((w) => <option key={w}>{w}</option>)}
              </select>
            )}
            <select aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value)} className={cx(selectCls, 'min-w-0 flex-1 md:w-44')}>
              {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
            <div className="hidden shrink-0 rounded-full border border-walnut-200 bg-white p-1 sm:flex" role="group" aria-label="View mode">
              {[['grid', LayoutGrid], ['list', List]].map(([v, Icon]) => (
                <button key={v} onClick={() => changeView(v)} aria-label={`${v} view`} aria-pressed={view === v}
                  className={cx('flex h-10 w-10 items-center justify-center rounded-full transition', view === v ? 'bg-walnut-700 text-cream-50' : 'text-charcoal-muted hover:text-walnut-700')}>
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-3 border-b border-walnut-100 pb-3 text-sm text-charcoal-muted sm:mt-5 sm:pb-4">
          Showing <strong className="text-charcoal">{shown.length}</strong> of <strong className="text-charcoal">{results.length}</strong> products
        </p>

        {results.length === 0 ? (
          <EmptyState
            className="mt-10"
            icon={SearchX}
            title={inCategory.length ? 'No matching products' : 'No products in this collection yet'}
            message={inCategory.length ? 'Try a different search term or wood type.' : 'Please check back soon, or contact us for custom orders.'}
            action={inCategory.length ? <Button variant="outline" onClick={() => { setQ(''); setWood(''); }}>Clear search</Button> : <Button to="/">Browse other collections</Button>}
          />
        ) : view === 'grid' ? (
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-7 sm:mt-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3">
            {shown.map((p, i) => (
              <div key={p.id} className="reveal" style={{ animationDelay: `${(i % pageSize) * 50}ms` }}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col gap-5">
            {shown.map((p) => <ProductCard key={p.id} product={p} view="list" />)}
          </div>
        )}

        {visible < results.length && (
          <div className="mt-14 flex justify-center">
            <Button variant="outline" size="lg" onClick={() => setVisible((v) => v + pageSize)}>Load more products</Button>
          </div>
        )}
      </section>

      {others.length > 0 && (
        <section className="border-t border-walnut-100 bg-cream-100">
          <div className="container-x py-14">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Keep exploring</p>
                <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Other collections</h2>
              </div>
              <Button to="/" variant="outline" className="hidden sm:inline-flex">All collections</Button>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((c) => <CategoryCard key={c.id} category={c} count={publicCountByCategory[c.id] || 0} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
