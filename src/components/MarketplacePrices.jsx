import { ArrowUpRight, Store } from 'lucide-react';
import { lastChecked, listingName, platformById, rankedListings } from '../utils/marketplaces';
import { cx, formatDate, formatPrice } from '../utils/helpers';

/** "Also sold on" — prices of this product on Amazon, Flipkart and other marketplaces. */
export default function MarketplacePrices({ product, settings, className = 'mt-7' }) {
  if (!settings.showMarketplacePrices) return null;
  const listings = rankedListings(product);
  if (!listings.length) return null;

  const fmt = (v) => formatPrice(v, settings.currency);
  const checked = lastChecked(product);

  return (
    <div className={cx('rounded-2xl border-2 border-walnut-200 bg-white p-4 shadow-soft sm:p-5', className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-charcoal-muted">
          <Store className="h-4 w-4 text-walnut-500" /> Price on other platforms
        </p>
        {checked && <span className="text-[11px] text-charcoal-muted">Prices checked {formatDate(checked)}</span>}
      </div>

      <ul className="mt-3 space-y-2">
        {listings.map((l) => {
          const pf = platformById(l.platform);
          const name = listingName(l);
          const off = l.mrp && l.price !== null && l.mrp > l.price ? Math.round((1 - l.price / l.mrp) * 100) : 0;
          const Row = l.url ? 'a' : 'div';
          return (
            <li key={l.id}>
              <Row
                {...(l.url ? { href: l.url, target: '_blank', rel: 'noopener noreferrer nofollow' } : {})}
                className={cx(
                  'group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition',
                  l.highest ? 'border-amber-300 bg-amber-50 ring-1 ring-amber-300' : 'border-walnut-100',
                  l.url && 'hover:border-walnut-300 hover:bg-cream-50',
                )}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-bold" style={{ background: pf.color, color: pf.text }} aria-hidden="true">
                  {name[0]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="truncate text-sm font-semibold text-charcoal">{name}</span>
                    {l.highest && <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-900">Highest price</span>}
                  </span>
                  {l.url && <span className="block text-xs text-charcoal-muted group-hover:text-walnut-700">View on {name}</span>}
                </span>
                <span className="text-right">
                  {l.price !== null ? (
                    <>
                      <span className="block text-sm font-semibold text-charcoal">{fmt(l.price)}</span>
                      {off > 0 && (
                        <span className="block text-[11px] text-charcoal-muted"><s>{fmt(l.mrp)}</s> <span className="font-semibold text-green-700">{off}% off</span></span>
                      )}
                    </>
                  ) : (
                    <span className="text-xs text-charcoal-muted">See price</span>
                  )}
                </span>
                {l.url && <ArrowUpRight className="h-4 w-4 shrink-0 text-charcoal-muted transition group-hover:text-walnut-700" />}
              </Row>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-[11px] leading-relaxed text-charcoal-muted">Marketplace prices can change at any time and may not include their delivery charges. Please check the platform for the current price.</p>
    </div>
  );
}
