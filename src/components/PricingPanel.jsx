import { Minus, Plus, Truck, BadgePercent, Info, Check, Package, Tag } from 'lucide-react';
import { bandLabel, normalizeDelivery, normalizeDeliveryOptions, priceBands } from '../utils/pricing';
import { cx, formatPrice } from '../utils/helpers';

/** Quantity stepper that respects the minimum order quantity. */
function QtyStepper({ value, onChange, min }) {
  const set = (v) => onChange(Math.max(min, Math.min(999999, Math.floor(Number(v) || min))));
  return (
    <div className="inline-flex items-center overflow-hidden rounded-full border border-walnut-200 bg-white">
      <button type="button" onClick={() => set(value - 1)} disabled={value <= min} className="grid h-11 w-11 place-items-center text-walnut-700 transition hover:bg-cream-100 disabled:opacity-30" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        value={value}
        onChange={(e) => onChange(e.target.value === '' ? '' : Math.max(0, Math.floor(Number(e.target.value) || 0)))}
        onBlur={(e) => set(e.target.value)}
        className="h-11 w-20 border-x border-walnut-100 bg-transparent text-center text-base font-semibold text-charcoal focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        aria-label="Quantity"
      />
      <button type="button" onClick={() => set(value + 1)} className="grid h-11 w-11 place-items-center text-walnut-700 transition hover:bg-cream-100" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
    </div>
  );
}

export default function PricingPanel({ product, settings, qty, setQty, optionId, setOptionId, quote, children }) {
  const fmt = (v) => formatPrice(v, settings.currency);
  const bands = settings.showPrices ? priceBands(product) : [];
  const base = bands[0]?.price;
  const delivery = normalizeDelivery(product.delivery);
  const options = normalizeDeliveryOptions(settings.deliveryOptions);
  const effectiveQty = Number(qty) || product.moq;
  const activeBand = [...bands].reverse().find((b) => effectiveQty >= b.from);
  const nextBand = bands.find((b) => b.from > effectiveQty);
  const showDelivery = settings.showDelivery;
  const freeAbove = Number(settings.freeDeliveryAbove) || null;

  return (
    <div className="mt-6 space-y-5">
      {/* Headline: price per piece + minimum order, side by side */}
      <div className="grid grid-cols-[1fr_auto] overflow-hidden rounded-2xl border border-walnut-200 bg-white shadow-soft">
        <div className="min-w-0 px-4 py-4 sm:px-5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-charcoal-muted"><Tag className="h-3.5 w-3.5 text-walnut-500" /> Price per piece</p>
          {quote.unit !== null ? (
            <>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-4xl font-bold leading-none text-walnut-800 sm:text-5xl">{fmt(quote.unit)}</span>
                <span className="text-sm text-charcoal-muted">/ piece</span>
              </p>
              {bands.length > 1 && quote.unit < base ? (
                <p className="mt-2 inline-block rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700">Bulk rate for {quote.qty} pcs · save {Math.round((1 - quote.unit / base) * 100)}%</p>
              ) : bands.length > 1 ? (
                <p className="mt-2 text-xs font-semibold text-green-700">Lower rates for bigger orders — see below</p>
              ) : null}
            </>
          ) : (
            <p className="mt-1 font-display text-3xl font-bold leading-tight text-walnut-800">Price on request</p>
          )}
        </div>
        <div className="flex flex-col items-center justify-center bg-walnut-700 px-5 py-4 text-center text-cream-50 sm:px-7">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-cream-200"><Package className="h-3.5 w-3.5" /> Min. order</p>
          <p className="mt-1 font-display text-4xl font-bold leading-none sm:text-5xl">{product.moq}</p>
          <p className="mt-1 text-xs font-semibold text-cream-200">{product.moq === 1 ? 'piece' : 'pieces'}</p>
        </div>
      </div>

      {/* Slot right under price + MOQ (marketplace prices) */}
      {children}

      {/* Bulk rates table */}
      {bands.length > 1 && (
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-charcoal-muted"><BadgePercent className="h-4 w-4 text-walnut-500" /> Bulk pricing</p>
          <div className="mt-2.5 overflow-hidden rounded-2xl border border-walnut-100 bg-white">
            {bands.map((b) => {
              const active = activeBand === b;
              const save = base ? Math.round((1 - b.price / base) * 100) : 0;
              return (
                <button
                  type="button"
                  key={b.from}
                  onClick={() => setQty(b.from)}
                  className={cx('flex w-full items-center justify-between gap-3 border-b border-walnut-100 px-4 py-3 text-left transition last:border-0', active ? 'bg-walnut-700 text-cream-50' : 'hover:bg-cream-50')}
                >
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    {active && <Check className="h-4 w-4" />}
                    {bandLabel(b)}
                  </span>
                  <span className="flex items-center gap-2.5">
                    {save > 0 && <span className={cx('rounded-full px-2 py-0.5 text-[11px] font-semibold', active ? 'bg-cream-50/15 text-cream-50' : 'bg-green-50 text-green-700')}>−{save}%</span>}
                    <span className={cx('text-sm font-semibold', active ? 'text-cream-50' : 'text-walnut-700')}>{fmt(b.price)} <span className={cx('font-normal', active ? 'text-cream-200' : 'text-charcoal-muted')}>/ pc</span></span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity + estimate */}
      <div className="rounded-2xl border border-walnut-100 bg-cream-50 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-charcoal">Quantity</p>
            <p className="text-xs text-charcoal-muted">Minimum {product.moq} pcs</p>
          </div>
          <QtyStepper value={qty} onChange={setQty} min={product.moq} />
        </div>
        {nextBand && quote.unit !== null && (
          <p className="mt-3 text-xs font-medium text-green-700">Order {nextBand.from}+ pcs to pay {fmt(nextBand.price)} per piece.</p>
        )}

        {showDelivery && delivery.mode === 'standard' && options.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold text-charcoal">Delivery</p>
            <div className="space-y-2">
              {options.map((o) => {
                const selected = (optionId || options[0].id) === o.id;
                return (
                  <label key={o.id} className={cx('flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition', selected ? 'border-walnut-600 bg-white ring-1 ring-walnut-600' : 'border-walnut-200 bg-white/60 hover:bg-white')}>
                    <span className="flex items-center gap-2.5">
                      <input type="radio" name="delivery" checked={selected} onChange={() => setOptionId(o.id)} className="accent-walnut-700" />
                      <span>
                        <span className="block text-sm font-semibold text-charcoal">{o.name}</span>
                        {o.time && <span className="block text-xs text-charcoal-muted">{o.time}</span>}
                      </span>
                    </span>
                    <span className="whitespace-nowrap text-right text-sm font-semibold text-walnut-700">
                      {o.price === null ? 'On request' : o.price === 0 ? 'Free' : fmt(o.price)}
                      {o.price ? <span className="block text-[11px] font-normal text-charcoal-muted">{o.chargeType === 'piece' ? 'per piece' : 'per order'}</span> : null}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {(quote.unit !== null || quote.delivery) && (
          <dl className="mt-4 space-y-1.5 border-t border-walnut-200/70 pt-4 text-sm">
            {quote.unit !== null && (
              <div className="flex justify-between gap-3">
                <dt className="text-charcoal-muted">{fmt(quote.unit)} × {quote.qty} pcs</dt>
                <dd className="font-semibold text-charcoal">{fmt(quote.subtotal)}</dd>
              </div>
            )}
            {quote.delivery && (
              <div className="flex justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-charcoal-muted"><Truck className="h-3.5 w-3.5" /> {delivery.mode === 'standard' ? 'Delivery' : quote.delivery.label}</dt>
                <dd className={cx('font-semibold', quote.delivery.free ? 'text-green-700' : 'text-charcoal')}>
                  {quote.delivery.amount === null ? 'Quoted on enquiry' : quote.delivery.free ? 'Free' : fmt(quote.delivery.amount)}
                </dd>
              </div>
            )}
            {quote.total !== null && (
              <div className="flex items-baseline justify-between gap-3 pt-2">
                <dt className="font-semibold text-charcoal">Estimated total</dt>
                <dd className="font-display text-2xl font-semibold text-walnut-700">{fmt(quote.total)}</dd>
              </div>
            )}
          </dl>
        )}

        {showDelivery && (delivery.note || settings.deliveryNote || (freeAbove && delivery.mode === 'standard')) && (
          <div className="mt-4 space-y-1.5 text-xs text-charcoal-muted">
            {freeAbove && delivery.mode === 'standard' && quote.subtotal !== null && quote.subtotal < freeAbove && (
              <p className="font-medium text-green-700">Free delivery on orders above {fmt(freeAbove)}.</p>
            )}
            {delivery.note && <p className="flex gap-1.5"><Info className="mt-px h-3.5 w-3.5 shrink-0" /> {delivery.note}</p>}
            {settings.deliveryNote && <p>{settings.deliveryNote}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
