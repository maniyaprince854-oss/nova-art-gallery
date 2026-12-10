import { Link } from 'react-router-dom';
import { ArrowUpRight, Package, Sparkles } from 'lucide-react';
import StoredImage from './StoredImage';
import { useCatalogue } from '../context/CatalogueContext';
import { cx, formatPrice } from '../utils/helpers';
import { hasBulkPricing, lowestPrice, unitPriceFor } from '../utils/pricing';
import { listingName, platformById, rankedListings } from '../utils/marketplaces';

/** Price + minimum order box shown on every product card.
 *  Phones: price on top, a full-width "Min. order" strip below. Wider screens: side by side. */
function PriceMoq({ price, bulkFrom, moq, large, listings = [], currency }) {
  const shown = listings.slice(0, 3);
  const more = listings.length - shown.length;
  return (
    <div className={cx('grid grid-cols-1 overflow-hidden rounded-xl border border-walnut-200 bg-cream-50 sm:grid-cols-[1fr_auto]', large && 'sm:rounded-2xl')}>
      <div className={cx('min-w-0 px-2.5 py-2 sm:px-3', large && 'sm:px-4 sm:py-3')}>
        <p className="text-[9px] font-semibold uppercase tracking-wide text-charcoal-muted sm:text-[10px] sm:tracking-wide">Price per piece</p>
        {price ? (
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1 leading-tight">
            <span className={cx('font-display text-xl font-bold text-walnut-800 sm:text-2xl', large && 'sm:text-[28px]')}>{price}</span>
            <span className="text-[11px] text-charcoal-muted sm:text-xs">/ pc</span>
          </p>
        ) : (
          <p className="mt-0.5 font-display text-base font-bold leading-tight text-walnut-800 sm:text-xl">Price on request</p>
        )}
        {bulkFrom && <p className="mt-0.5 text-[10px] font-semibold leading-snug text-green-700 sm:text-xs">Bulk from {bulkFrom}</p>}
      </div>
      <div className={cx('flex items-center justify-between gap-2 bg-walnut-700 px-2.5 py-1.5 text-cream-50 sm:flex-col sm:justify-center sm:gap-0 sm:px-3.5 sm:py-2 sm:text-center', large && 'sm:px-5')}>
        <p className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-cream-200 sm:text-[10px]"><Package className="h-3 w-3" /> Min. order</p>
        <p className={cx('whitespace-nowrap font-display text-base font-bold leading-tight sm:mt-0.5 sm:text-2xl', large && 'sm:text-[28px]')}>{moq}<span className="ml-0.5 font-sans text-[11px] font-semibold sm:text-xs"> pcs</span></p>
      </div>
      {shown.length > 0 && (
        <div className="border-t border-walnut-200 bg-white px-2.5 py-2 sm:col-span-2 sm:px-3">
          <p className="mb-1 text-[9px] font-semibold uppercase tracking-wide text-charcoal-muted sm:text-[10px] sm:tracking-wide">On other platforms</p>
          <ul className="space-y-1">
            {shown.map((l) => {
              const pf = platformById(l.platform);
              const name = listingName(l);
              return (
                <li key={l.id} className={cx("-mx-1 flex items-center gap-1.5 rounded px-1 py-0.5 text-[11px] leading-tight sm:text-[13px]", l.highest && "bg-amber-50 ring-1 ring-amber-200")}>
                  <span className="grid h-4 w-4 shrink-0 place-items-center rounded text-[8px] font-bold sm:h-5 sm:w-5 sm:text-[10px]" style={{ background: pf.color, color: pf.text }} aria-hidden="true">{name[0]}</span>
                  <span className="min-w-0 flex-1 truncate text-charcoal-light">{name}</span>
                  <span className={cx('whitespace-nowrap font-bold', l.highest ? 'text-amber-900' : 'text-charcoal')}>{l.price !== null ? formatPrice(l.price, currency) : '—'}</span>
                </li>
              );
            })}
          </ul>
          {more > 0 && <p className="mt-1 text-[10px] text-charcoal-muted sm:text-[11px]">+{more} more platform{more > 1 ? 's' : ''}</p>}
        </div>
      )}
    </div>
  );
}

export default function ProductCard({ product, view = 'grid', className }) {
  const { categoryById, settings } = useCatalogue();
  const category = categoryById[product.categoryId];
  const bulk = settings.showPrices && hasBulkPricing(product);
  // Main price = price per piece at the minimum order; bulk rate shown separately.
  const price = settings.showPrices ? formatPrice(unitPriceFor(product, product.moq), settings.currency) : null;
  const bulkFrom = bulk ? formatPrice(lowestPrice(product), settings.currency) : null;
  const listings = settings.showMarketplacePrices ? rankedListings(product) : [];
  const href = `/products/${product.id}`;

  if (view === 'list') {
    return (
      <article className={cx('group flex flex-col overflow-hidden rounded-2xl border border-walnut-100 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:flex-row', className)}>
        <Link to={href} className="relative block aspect-[4/3] shrink-0 overflow-hidden sm:w-72 sm:self-center sm:rounded-xl sm:m-4">
          <StoredImage size="thumb" id={product.primaryImageId} alt={product.name} className="h-full w-full" imgClassName="transition-transform duration-700 group-hover:scale-105" />
        </Link>
        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-walnut-500">
            <span>{category?.name || 'Uncategorised'}</span>
            <span className="text-walnut-200">•</span>
            <span className="font-mono tracking-wider text-charcoal-muted">{product.sku}</span>
          </div>
          <Link to={href}>
            <h3 className="mt-2 font-display text-2xl font-semibold leading-tight text-charcoal transition-colors group-hover:text-walnut-700">{product.name}</h3>
          </Link>
          {product.shortDescription && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal-muted">{product.shortDescription}</p>}
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-charcoal-light">
            {product.woodType && <span className="rounded-full bg-cream-100 px-3 py-1">{product.woodType}</span>}
            {product.customisable && <span className="rounded-full bg-cream-100 px-3 py-1">Customisable</span>}
            {bulk && <span className="rounded-full bg-green-50 px-3 py-1 text-green-700">Bulk discounts</span>}
          </div>
          <div className="mt-auto flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="sm:w-80"><PriceMoq price={price} bulkFrom={bulkFrom} moq={product.moq} large listings={listings} currency={settings.currency} /></div>
            <Link to={href} className="inline-flex items-center gap-1.5 rounded-full border border-walnut-300 px-4 py-2 text-sm font-semibold text-walnut-800 transition hover:bg-walnut-700 hover:text-cream-50">
              View Details <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={cx('group flex h-full flex-col', className)}>
      <Link to={href} className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-cream-200 sm:rounded-2xl">
        <StoredImage size="thumb" id={product.primaryImageId} alt={product.name} className="h-full w-full" imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        <div className="absolute inset-0 bg-gradient-to-t from-walnut-900/40 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        {product.featured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-offwhite/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-walnut-700 backdrop-blur">
            <Sparkles className="h-3 w-3" /> Featured
          </span>
        )}
        <span className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-offwhite text-walnut-800 opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col pt-2.5 sm:pt-4">
        <div className="flex flex-col gap-0.5 text-[10px] font-semibold uppercase tracking-wide sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:text-[11px] sm:tracking-wide">
          <span className="truncate text-walnut-500">{category?.name || 'Uncategorised'}</span>
          <span className="shrink-0 font-mono tracking-wider text-charcoal-muted">{product.sku}</span>
        </div>
        <Link to={href}>
          <h3 className="mt-1 line-clamp-2 font-display text-[15px] font-semibold capitalize leading-snug text-charcoal transition-colors group-hover:text-walnut-700 sm:mt-1.5 sm:text-[22px]">{product.name}</h3>
        </Link>
        <div className="pt-2 sm:pt-3">
          <Link to={href} aria-label={`${product.name} — view details`} className="block transition hover:opacity-90">
            <PriceMoq price={price} bulkFrom={bulkFrom} moq={product.moq} listings={listings} currency={settings.currency} />
          </Link>
        </div>
      </div>
    </article>
  );
}
