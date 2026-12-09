import { useMemo } from 'react';
import { MessageCircle, Truck, Gem, PencilRuler, Layers } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import CategoryShowcase, { CategoryChip } from '../components/CategoryShowcase';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { whatsappLink } from '../utils/helpers';

const PROMISES = [
  { icon: Truck, label: 'Manufacturer direct' },
  { icon: Gem, label: 'Quality craftsmanship' },
  { icon: Layers, label: 'Bulk orders' },
  { icon: PencilRuler, label: 'Custom designs' },
];

export default function Home() {
  usePageTitle('');
  const { settings, activeCategories, publicProducts } = useCatalogue();

  const byCategory = useMemo(() => {
    const map = {};
    for (const p of publicProducts) (map[p.categoryId] ||= []).push(p);
    // Preview strips follow product-code order (publicProducts is already sorted by code)
    return map;
  }, [publicProducts]);

  const odd = activeCategories.length % 2 === 1;

  return (
    <>
      {/* Compact intro — categories are visible immediately below */}
      <section className="relative overflow-hidden border-b border-walnut-100 bg-cream-100">
        <div className="wood-lines pointer-events-none absolute inset-0 opacity-[0.28]" />
        <div className="container-x relative py-10 sm:py-14">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow reveal">{settings.tagline || 'Our collections'}</p>
              <h1 className="reveal mt-4 font-display text-4xl font-semibold leading-[1.05] text-charcoal sm:text-5xl lg:text-6xl" style={{ animationDelay: '.08s' }}>
                {settings.heroHeading}
              </h1>
              <p className="reveal mt-4 line-clamp-3 max-w-xl text-[15px] leading-relaxed text-charcoal-muted" style={{ animationDelay: '.16s' }}>
                {settings.heroSubtitle}
              </p>
            </div>
            <dl className="reveal flex gap-8 lg:pb-2" style={{ animationDelay: '.24s' }}>
              {[[activeCategories.length, 'Collections'], [publicProducts.length, 'Products']].map(([v, l]) => (
                <div key={l} className="border-l-2 border-beige pl-4">
                  <dt className="font-display text-4xl font-semibold text-walnut-700">{v}</dt>
                  <dd className="text-xs font-bold uppercase tracking-wide text-charcoal-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {activeCategories.length > 0 && (
            <nav aria-label="Jump to collection" className="reveal -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" style={{ animationDelay: '.3s' }}>
              {activeCategories.map((c) => (
                <CategoryChip key={c.id} category={c} to={`/category/${c.slug}`} imageId={c.imageId} />
              ))}
            </nav>
          )}
        </div>
      </section>

      {/* Category showcase */}
      <section id="collections" className="container-x py-12 sm:py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Shop by category</p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-charcoal sm:text-4xl">Explore our collections</h2>
          </div>
          <Button to="/products" variant="outline" className="hidden sm:inline-flex">View all products</Button>
        </div>

        {activeCategories.length ? (
          <div className="grid gap-6 sm:gap-8 lg:grid-cols-2">
            {activeCategories.map((c, i) => (
              <CategoryShowcase
                key={c.id}
                category={c}
                index={i}
                products={byCategory[c.id] || []}
                wide={odd && i === activeCategories.length - 1}
              />
            ))}
          </div>
        ) : (
          <EmptyState title="Collections coming soon" message="Categories added from the admin panel will appear here." />
        )}

        <div className="mt-8 text-center sm:hidden">
          <Button to="/products" variant="outline">View all products</Button>
        </div>
      </section>

      {/* Slim trust + enquiry band */}
      <section className="relative overflow-hidden bg-walnut-800">
        <div className="wood-lines pointer-events-none absolute inset-0 opacity-[0.06]" />
        <div className="container-x relative flex flex-col gap-8 py-12 lg:flex-row lg:items-center lg:justify-between">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
            {PROMISES.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm font-semibold text-cream-100">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige text-walnut-900"><Icon className="h-4 w-4" /></span>
                {label}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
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
