import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Truck, Gem, PencilRuler, Layers, ArrowRight } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import ProductCard from '../components/ProductCard';
import StoredImage from '../components/StoredImage';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { cx, whatsappLink } from '../utils/helpers';

const PROMISES = [
  { icon: Truck, label: 'Manufacturer direct' },
  { icon: Gem, label: 'Quality craftsmanship' },
  { icon: Layers, label: 'Bulk orders' },
  { icon: PencilRuler, label: 'Custom designs' },
];

const PER_CATEGORY = 8;
const sectionId = (c) => `cat-${c.slug}`;

/** Sticky bar of categories: tap to jump to that category's products. Highlights the one in view. */
function CategoryBar({ categories, counts }) {
  const [active, setActive] = useState(categories[0]?.id);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.dataset.cat);
      },
      { rootMargin: '-140px 0px -55% 0px' },
    );
    categories.forEach((c) => {
      const el = document.getElementById(sectionId(c));
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [categories]);

  // Keep the active chip visible inside the horizontal bar.
  useEffect(() => {
    document.getElementById(`chip-${active}`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [active]);

  const jump = (c) => {
    setActive(c.id);
    document.getElementById(sectionId(c))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="sticky top-16 z-40 border-b border-walnut-100 bg-offwhite/95 backdrop-blur-md sm:top-20">
      <nav aria-label="Categories" className="container-x no-scrollbar flex gap-2 overflow-x-auto py-2.5">
        {categories.map((c) => {
          const on = active === c.id;
          return (
            <button
              key={c.id}
              id={`chip-${c.id}`}
              type="button"
              onClick={() => jump(c)}
              aria-current={on ? 'true' : undefined}
              className={cx(
                'flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-sm font-semibold transition',
                on ? 'border-walnut-700 bg-walnut-700 text-cream-50' : 'border-walnut-200 bg-white text-charcoal-light hover:border-walnut-400',
              )}
            >
              <StoredImage size="thumb" id={c.imageId} alt="" className="h-7 w-7 shrink-0 rounded-full" />
              <span className="whitespace-nowrap capitalize">{c.name}</span>
              <span className={cx('rounded-full px-1.5 text-[11px]', on ? 'bg-cream-50/20' : 'bg-cream-200 text-charcoal-muted')}>{counts[c.id] || 0}</span>
            </button>
          );
        })}
        <Link
          to="/products"
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-walnut-300 px-3.5 text-sm font-semibold text-walnut-700 hover:bg-walnut-50"
        >
          All products <ArrowRight className="h-4 w-4" />
        </Link>
      </nav>
    </div>
  );
}

function CategorySection({ category, products }) {
  const to = `/category/${category.slug}`;
  const shown = products.slice(0, PER_CATEGORY);
  return (
    <section id={sectionId(category)} data-cat={category.id} className="scroll-mt-32 sm:scroll-mt-40">
      <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-semibold capitalize leading-tight text-charcoal sm:text-3xl">{category.name}</h2>
          <p className="mt-0.5 text-sm text-charcoal-muted">
            {products.length} product{products.length === 1 ? '' : 's'}
            {category.description && <span className="hidden sm:inline"> · {category.description}</span>}
          </p>
        </div>
        <Link to={to} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-walnut-700 hover:underline">
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
        {shown.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      {products.length > shown.length && (
        <div className="mt-6 text-center">
          <Button to={to} variant="outline">See all {products.length} in {category.name}</Button>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  usePageTitle('');
  const { settings, activeCategories, publicProducts } = useCatalogue();

  const byCategory = useMemo(() => {
    const map = {};
    for (const p of publicProducts) (map[p.categoryId] ||= []).push(p); // already in product-code order
    return map;
  }, [publicProducts]);
  const counts = useMemo(() => Object.fromEntries(Object.entries(byCategory).map(([k, v]) => [k, v.length])), [byCategory]);
  const withProducts = useMemo(() => activeCategories.filter((c) => byCategory[c.id]?.length), [activeCategories, byCategory]);

  return (
    <>
      {/* Slim intro — products start right below */}
      <section className="relative overflow-hidden bg-cream-100">
        <div className="wood-lines pointer-events-none absolute inset-0 opacity-[0.28]" />
        <div className="container-x relative py-5 sm:py-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">{settings.tagline || 'Our collections'}</p>
              <h1 className="mt-1.5 font-display text-[26px] font-semibold leading-tight text-charcoal sm:mt-3 sm:text-5xl sm:leading-[1.05]">
                {settings.heroHeading}
              </h1>
              <p className="mt-3 hidden max-w-xl text-[15px] leading-relaxed text-charcoal-muted sm:line-clamp-2">{settings.heroSubtitle}</p>
            </div>
            <dl className="hidden gap-8 sm:flex lg:pb-2">
              {[[withProducts.length, 'Collections'], [publicProducts.length, 'Products']].map(([v, l]) => (
                <div key={l} className="border-l-2 border-beige pl-4">
                  <dt className="font-display text-4xl font-semibold text-walnut-700">{v}</dt>
                  <dd className="text-xs font-bold uppercase tracking-wide text-charcoal-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {withProducts.length > 0 && <CategoryBar categories={withProducts} counts={counts} />}

      <div className="container-x space-y-12 py-6 sm:space-y-16 sm:py-12">
        {withProducts.length ? (
          withProducts.map((c) => <CategorySection key={c.id} category={c} products={byCategory[c.id]} />)
        ) : (
          <EmptyState title="Products coming soon" message="Products added from the admin panel will appear here." />
        )}
        {withProducts.length > 0 && (
          <div className="text-center">
            <Button to="/products" variant="outline" size="lg">Browse all {publicProducts.length} products</Button>
          </div>
        )}
      </div>

      {/* Slim trust + enquiry band */}
      <section className="relative overflow-hidden bg-walnut-800">
        <div className="wood-lines pointer-events-none absolute inset-0 opacity-[0.06]" />
        <div className="container-x relative flex flex-col gap-8 py-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 sm:gap-x-8">
            {PROMISES.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm font-semibold text-cream-100">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige text-walnut-900"><Icon className="h-4 w-4" /></span>
                {label}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button variant="whatsapp" icon={MessageCircle} href={whatsappLink(settings.whatsapp, `Hello ${settings.companyName}, I would like to discuss an order.`)} target="_blank" rel="noreferrer">
              Enquire on WhatsApp
            </Button>
            <Button variant="outlineLight" to="/contact">Contact us</Button>
          </div>
        </div>
      </section>
    </>
  );
}
