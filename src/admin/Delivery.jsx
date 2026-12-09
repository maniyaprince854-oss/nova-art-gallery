import { ExternalLink, Plus, Trash2, ArrowUp, ArrowDown, Truck } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import SettingsSection from './components/SettingsSection';
import { Card, Field, Input, Select, Textarea, Toggle } from '../components/ui/Form';
import { formatPrice, uid } from '../utils/helpers';
import { normalizeDeliveryOptions } from '../utils/pricing';

const blankOption = () => ({ id: uid('dlv'), name: '', price: '', chargeType: 'order', time: '' });

function OptionsEditor({ options, onChange, errors }) {
  const setRow = (i, k, v) => onChange(options.map((o, j) => (j === i ? { ...o, [k]: v } : o)));
  const move = (i, d) => {
    const next = [...options];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {options.map((o, i) => (
        <div key={o.id || i} className="rounded-2xl border border-walnut-100 bg-cream-50/60 p-3 sm:p-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <Field label="Delivery method" className="sm:col-span-8" error={errors[`name${i}`]}>
              <Input value={o.name} onChange={(e) => setRow(i, 'name', e.target.value)} placeholder="e.g. Standard courier (all India)" error={errors[`name${i}`]} />
            </Field>
            <Field label="Delivery time" className="sm:col-span-4">
              <Input value={o.time} onChange={(e) => setRow(i, 'time', e.target.value)} placeholder="5–7 days" />
            </Field>
            <Field label="Charge" className="sm:col-span-6" hint="Empty = quoted on request" error={errors[`price${i}`]}>
              <Input type="number" min="0" step="0.01" inputMode="decimal" value={o.price ?? ''} onChange={(e) => setRow(i, 'price', e.target.value)} placeholder="Quote" error={errors[`price${i}`]} />
            </Field>
            <Field label="Charged" className="sm:col-span-6">
              <Select value={o.chargeType} onChange={(e) => setRow(i, 'chargeType', e.target.value)}>
                <option value="order">Per order</option>
                <option value="piece">Per piece</option>
              </Select>
            </Field>
          </div>
          <div className="mt-2 flex justify-end gap-1">
            <button type="button" className="icon-btn h-8 w-8" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
            <button type="button" className="icon-btn h-8 w-8" disabled={i === options.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
            <button type="button" className="icon-btn h-8 w-8 hover:!text-red-600" onClick={() => onChange(options.filter((_, j) => j !== i))} aria-label="Remove delivery method"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...options, blankOption()])} className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-walnut-300 px-4 py-2 text-sm font-semibold text-walnut-700 hover:bg-cream-100">
        <Plus className="h-4 w-4" /> Add delivery method
      </button>
    </div>
  );
}

export default function Delivery() {
  usePageTitle('Delivery & Courier');
  const { settings } = useCatalogue();
  const live = normalizeDeliveryOptions(settings.deliveryOptions);

  const validate = (d) => {
    const e = {};
    (d.deliveryOptions || []).forEach((o, i) => {
      if (!String(o.name || '').trim()) e[`name${i}`] = 'Name is required';
      if (o.price !== '' && o.price !== null && (isNaN(Number(o.price)) || Number(o.price) < 0)) e[`price${i}`] = 'Invalid amount';
    });
    const f = d.freeDeliveryAbove;
    if (f !== '' && f !== null && (isNaN(Number(f)) || Number(f) < 0)) e.freeDeliveryAbove = 'Enter a valid amount or leave empty';
    return e;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-semibold">Delivery &amp; courier</h2>
          <p className="text-sm text-charcoal-muted">Standard delivery charges shown on every product page. Individual products can override them (Edit product → Delivery &amp; courier).</p>
        </div>
        <a href={`${import.meta.env.BASE_URL}products`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-walnut-700 hover:underline">See on website <ExternalLink className="h-4 w-4" /></a>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SettingsSection
            title="Delivery rates"
            description="Add each courier or delivery method you offer with its charge."
            keys={['showDelivery', 'deliveryOptions', 'freeDeliveryAbove', 'deliveryNote']}
            validate={validate}
          >
            {(d, set, errors) => (
              <>
                <Toggle id="d-show" label="Show delivery charges on the website" description="When off, delivery is not mentioned on product pages" checked={d.showDelivery} onChange={(v) => set('showDelivery', v)} />
                <OptionsEditor options={d.deliveryOptions || []} onChange={(v) => set('deliveryOptions', v)} errors={errors} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={`Free delivery above (${settings.currency})`} hint="Order value for free delivery. Leave empty to turn off." error={errors.freeDeliveryAbove}>
                    <Input type="number" min="0" step="1" inputMode="decimal" value={d.freeDeliveryAbove ?? ''} onChange={(e) => set('freeDeliveryAbove', e.target.value === '' ? null : e.target.value)} placeholder="e.g. 50000" error={errors.freeDeliveryAbove} />
                  </Field>
                </div>
                <Field label="Delivery note" hint="Shown under the delivery charges on product pages">
                  <Textarea rows={3} value={d.deliveryNote} onChange={(e) => set('deliveryNote', e.target.value)} />
                </Field>
              </>
            )}
          </SettingsSection>
        </div>

        <Card title="Live preview" description="How customers see it on a product page.">
          {settings.showDelivery && live.length ? (
            <ul className="divide-y divide-walnut-100 rounded-xl border border-walnut-100">
              {live.map((o) => (
                <li key={o.id} className="flex items-start justify-between gap-3 px-3.5 py-3">
                  <div className="flex gap-2.5">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-walnut-500" />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">{o.name}</p>
                      {o.time && <p className="text-xs text-charcoal-muted">{o.time}</p>}
                    </div>
                  </div>
                  <p className="whitespace-nowrap text-right text-sm font-semibold text-walnut-700">
                    {o.price === null ? 'On request' : o.price === 0 ? 'Free' : formatPrice(o.price, settings.currency)}
                    {o.price ? <span className="block text-[11px] font-normal text-charcoal-muted">{o.chargeType === 'piece' ? 'per piece' : 'per order'}</span> : null}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-charcoal-muted">Delivery charges are hidden on the website.</p>
          )}
          {settings.showDelivery && settings.freeDeliveryAbove ? (
            <p className="mt-3 rounded-xl bg-green-50 px-3.5 py-2.5 text-sm font-semibold text-green-800">Free delivery on orders above {formatPrice(settings.freeDeliveryAbove, settings.currency)}</p>
          ) : null}
          <p className="mt-3 text-xs text-charcoal-muted">Preview updates after you save.</p>
        </Card>
      </div>
    </div>
  );
}
