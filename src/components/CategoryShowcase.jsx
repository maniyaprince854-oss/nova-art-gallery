import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import StoredImage from './StoredImage';
import { cx, formatPrice } from '../utils/helpers';
import { useCatalogue } from '../context/CatalogueContext';
import { unitPriceFor } from '../utils/pricing';
import { listingName, rankedListings } from '../utils/marketplaces';

const PREVIEW = 4;

/** Large category card: cover image + a strip of real products from the category. */
export default function CategoryShowcase({ category, products, index, wide = false }) {
  const { settings } = useCatalogue();
  const priceOf = (p) => (settings.showPrices ? formatPrice(unitPriceFor(p, p.moq), settings.currency) : null);
  const onlineOf = (p) => {
    if (!settings.showMarketplacePrices) return null;
    const best = rankedListings(p).find((l) => l.price !== null);
    return best ? `${listingName(best)} ${formatPrice(best.price, settings.currency)}` : null;
  };
  const href = `/category/${category.slug}`;
  const count = products.length;
  const preview = products.slice(0, PREVIEW);
  const extra = count - PREVIEW;

  return (
    <article
      className={cx(
        'group/card reveal flex flex-col overflow-hidden rounded-[28px] border border-walnut-100 bg-white shadow-soft transition-shadow duration-500 hover:shadow-lift',
        wide && 'lg:col-span-2 lg:grid lg:grid-cols-2',
      )}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Cover */}
      <Link to={href} className={cx('relative block aspect-[16/10] overflow-hidden bg-walnut-800', wide && 'lg:aspect-auto lg:min-h-[380px]')}>
        <StoredImage
          size="thumb"
          id={category.imageId}
          alt={category.name}
          className="absolute inset-0 h-full w-full"
          imgClassName="transition-transform duration-[1200ms] ease-out group-hover/card:scale-[1.07]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-walnut-900/85 via-walnut-900/20 to-transparent" />
        <span className="absolute right-5 top-5 rounded-full bg-offwhite/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-walnut-800 backdrop-blur">
          {count} {count === 1 ? 'Product' : 'Products'}
        </span>
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
          <h2 className="font-display text-3xl font-semibold leading-tight text-cream-50 sm:text-4xl">{category.name}</h2>
          {category.description && (
            <p className="mt-2 line-clamp-2 max-w-lg text-sm leading-relaxed text-cream-100/80">{category.description}</p>
          )}
        </div>
      </Link>

      {/* Product preview strip */}
      <div className={cx('flex flex-1 flex-col p-5 sm:p-6', wide && 'lg:justify-center lg:p-10')}>
        {wide && (
          <p className="mb-5 hidden text-xs font-bold uppercase tracking-wide text-walnut-500 lg:block">Inside this collection</p>
        )}
        {preview.length ? (
          <ul className={cx('grid grid-cols-4 gap-2.5 sm:gap-3', wide && 'lg:grid-cols-2 lg:gap-4')}>
            {preview.map((p, i) => {
              const isMoreTile = i === PREVIEW - 1 && extra > 0;
              return (
                <li key={p.id}>
                  <Link to={isMoreTile ? href : `/products/${p.id}`} className="group/item block" title={p.name}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-cream-200 sm:rounded-2xl">
                      <StoredImage size="thumb" id={p.primaryImageId} alt={p.name} className="h-full w-full" imgClassName="transition-transform duration-500 group-hover/item:scale-110" />
                      {isMoreTile && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-walnut-900/70 text-cream-50 transition group-hover/item:bg-walnut-900/80">
                          <span className="font-display text-2xl font-semibold sm:text-3xl">+{extra + 1}</span>
                          <span className="text-[10px] font-bold uppercase tracking-wide">more</span>
                        </div>
                      )}
                    </div>
                    <p className={cx('mt-2 line-clamp-1 text-[11px] font-semibold text-charcoal-light transition group-hover/item:text-walnut-700 sm:text-xs', isMoreTile && 'invisible')}>
                      {p.name}
                    </p>
                    {!isMoreTile && (
                      <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 text-[11px] leading-tight sm:text-xs">
                        <span className="font-bold text-walnut-800">{priceOf(p) || 'On request'}</span>
                        <span className="text-charcoal-muted">· MOQ {p.moq}</span>
                      </p>
                    )}
                    {!isMoreTile && onlineOf(p) && (
                      <p className="mt-0.5 truncate text-[10px] leading-tight text-charcoal-muted sm:text-[11px]">Online: <span className="font-semibold text-charcoal-light">{onlineOf(p)}</span></p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-2xl bg-cream-50 px-4 py-6 text-center text-sm text-charcoal-muted">New products coming soon.</p>
        )}

        <Link
          to={href}
          className="mt-5 flex items-center justify-between rounded-2xl bg-cream-100 px-5 py-3.5 text-sm font-semibold text-walnut-800 transition-colors duration-300 group-hover/card:bg-walnut-700 group-hover/card:text-cream-50"
        >
          <span>Explore {category.name}</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/70 text-walnut-800 transition-transform duration-300 group-hover/card:translate-x-1">
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      </div>
    </article>
  );
}

/** Small round chip used in the category switcher bar. */
export function CategoryChip({ category, active, to, label, imageId }) {
  return (
    <Link
      to={to}
      className={cx(
        'flex shrink-0 items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-semibold transition',
        active ? 'border-walnut-700 bg-walnut-700 text-cream-50 shadow-soft' : 'border-walnut-200 bg-white text-charcoal-light hover:border-walnut-400 hover:text-walnut-800',
      )}
      aria-current={active ? 'page' : undefined}
    >
      {imageId !== undefined ? (
        <StoredImage size="thumb" id={imageId} alt="" className="h-8 w-8 shrink-0 rounded-full" />
      ) : (
        <span className={cx('flex h-8 w-8 items-center justify-center rounded-full', active ? 'bg-cream-50/15' : 'bg-cream-200')}>
          <ArrowUpRight className="h-4 w-4" />
        </span>
      )}
      <span className="whitespace-nowrap">{label || category?.name}</span>
    </Link>
  );
}
