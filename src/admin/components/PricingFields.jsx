import { Plus, Trash2, Layers, Truck } from 'lucide-react';
import { Field, Input, Select, Textarea } from '../../components/ui/Form';
import { bandLabel, DELIVERY_MODES, priceBands } from '../../utils/pricing';
import { cx, formatPrice } from '../../utils/helpers';

/** Rows of "from N pieces → price per piece". */
export function PriceTiersEditor({ tiers, onChange, basePrice, moq, currency, error }) {
  const setRow = (i, k, v) => onChange(tiers.map((t, j) => (j === i ? { ...t, [k]: v } : t)));
  const lastQty = Math.max(Number(moq) || 1, ...tiers.map((t) => Number(t.minQty) || 0));
  const addRow = () => {
    const next = lastQty < 10 ? 10 : Math.ceil((lastQty * 2) / 10) * 10;
    onChange([...tiers, { minQty: String(next), price: '' }]);
  };

  // Live preview of what the customer will see.
  const preview = priceBands({
    price: basePrice === '' || basePrice === null ? null : Number(basePrice),
    moq: Number(moq) || 1,
    priceTiers: tiers,
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Layers className="h-4 w-4 text-walnut-500" />
        <p className="text-sm font-semibold text-charcoal-light">Bulk / quantity rates</p>
      </div>
      <p className="-mt-1 text-xs text-charcoal-muted">Lower price per piece for bigger orders. Example: from 50 pcs → ₹6,400 per piece.</p>

      {tiers.length > 0 && (
        <div className="space-y-2">
          <div className="grid grid-cols-[1fr_1fr_36px] gap-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
            <span>From qty (pcs)</span><span>Price / piece</span><span />
          </div>
          {tiers.map((t, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_36px] items-center gap-2">
              <Input aria-label={`Tier ${i + 1} minimum quantity`} type="number" min="1" step="1" inputMode="numeric" value={t.minQty} onChange={(e) => setRow(i, 'minQty', e.target.value)} placeholder="50" className="!px-3" />
              <Input aria-label={`Tier ${i + 1} price per piece`} type="number" min="0" step="0.01" inputMode="decimal" value={t.price} onChange={(e) => setRow(i, 'price', e.target.value)} placeholder="0.00" className="!px-3" />
              <button type="button" className="icon-btn h-9 w-9" onClick={() => onChange(tiers.filter((_, j) => j !== i))} aria-label={`Remove tier ${i + 1}`}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
      {error && <p className="text-xs font-medium text-red-600" data-error="true">{error}</p>}

      <button type="button" onClick={addRow} className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-walnut-300 px-3.5 py-1.5 text-sm font-semibold text-walnut-700 hover:bg-cream-100">
        <Plus className="h-4 w-4" /> Add quantity rate
      </button>

      {preview.length > 0 && (
        <div className="rounded-xl border border-walnut-100 bg-cream-50 p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">Customers will see</p>
          <ul className="space-y-1 text-sm">
            {preview.map((b) => (
              <li key={b.from} className="flex justify-between gap-3">
                <span className="text-charcoal-light">{bandLabel(b)}</span>
                <span className="font-semibold text-walnut-700">{formatPrice(b.price, currency)} / pc</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Per-product delivery / courier setting. */
export function ProductDeliveryEditor({ value, onChange, currency, error }) {
  const set = (k, v) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-4">
      <Field label="Delivery charge" htmlFor="p-dmode">
        <Select id="p-dmode" value={value.mode} onChange={(e) => set('mode', e.target.value)}>
          {DELIVERY_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </Select>
      </Field>
      {value.mode === 'standard' && (
        <p className="-mt-2 flex items-start gap-2 rounded-xl bg-cream-50 p-3 text-xs text-charcoal-muted">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-walnut-500" />
          Uses the rates in Admin → Delivery &amp; Courier. Choose “Custom” for heavy or bulky items.
        </p>
      )}
      {value.mode === 'custom' && (
        <div className="grid grid-cols-2 gap-2">
          <Field label={`Amount (${currency})`} error={error} htmlFor="p-dcharge">
            <Input id="p-dcharge" type="number" min="0" step="0.01" inputMode="decimal" value={value.charge ?? ''} onChange={(e) => set('charge', e.target.value)} placeholder="0.00" error={error} data-error={error ? 'true' : undefined} />
          </Field>
          <Field label="Charged" htmlFor="p-dtype">
            <Select id="p-dtype" value={value.chargeType} onChange={(e) => set('chargeType', e.target.value)}>
              <option value="order">Per order</option>
              <option value="piece">Per piece</option>
            </Select>
          </Field>
        </div>
      )}
      <Field label="Delivery note (optional)" htmlFor="p-dnote" hint="e.g. Ships flat-packed · Dispatch in 7 days">
        <Textarea id="p-dnote" rows={2} value={value.note} onChange={(e) => set('note', e.target.value)} className={cx(value.mode === 'quote' && 'border-walnut-300')} />
      </Field>
    </div>
  );
}
