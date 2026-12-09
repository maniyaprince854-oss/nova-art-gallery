import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { Field, Input, Select } from '../../components/ui/Form';
import { PLATFORMS, isHttpUrl, platformById } from '../../utils/marketplaces';
import { uid } from '../../utils/helpers';

const today = () => new Date().toISOString().slice(0, 10);

export const blankListing = (used = []) => ({
  id: uid('mkt'),
  platform: PLATFORMS.find((p) => !used.includes(p.id))?.id || 'other',
  customName: '', price: '', mrp: '', url: '', updatedAt: today(),
});

/** Validation messages keyed by row index, e.g. { url0: '…' }. */
export function validateListings(list) {
  const e = {};
  list.forEach((l, i) => {
    if (!String(l.url || '').trim() && (l.price === '' || l.price === null)) e[`row${i}`] = 'Add a link or a price (or remove this row)';
    if (String(l.url || '').trim() && !isHttpUrl(l.url)) e[`url${i}`] = 'Paste the full link starting with https://';
    if (l.price !== '' && l.price !== null && (isNaN(Number(l.price)) || Number(l.price) < 0)) e[`price${i}`] = 'Invalid price';
    if (l.mrp !== '' && l.mrp !== null && (isNaN(Number(l.mrp)) || Number(l.mrp) < 0)) e[`mrp${i}`] = 'Invalid MRP';
    if (l.platform === 'other' && !String(l.customName || '').trim()) e[`name${i}`] = 'Enter the platform name';
  });
  return e;
}

export default function MarketplaceEditor({ listings, onChange, currency, errors = {} }) {
  const setRow = (i, patch) =>
    onChange(listings.map((l, j) => (j === i ? { ...l, ...patch, ...('price' in patch || 'mrp' in patch ? { updatedAt: today() } : {}) } : l)));

  return (
    <div className="space-y-3">
      {listings.map((l, i) => {
        const pf = platformById(l.platform);
        return (
          <div key={l.id || i} className="rounded-2xl border border-walnut-100 bg-cream-50/60 p-3 sm:p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal">
                <span className="grid h-7 w-7 place-items-center rounded-lg text-xs font-bold" style={{ background: pf.color, color: pf.text }}>{pf.name[0]}</span>
                {l.platform === 'other' && l.customName ? l.customName : pf.name}
              </span>
              <div className="flex items-center gap-1">
                {isHttpUrl(l.url) && (
                  <a href={l.url} target="_blank" rel="noreferrer" className="icon-btn h-8 w-8" aria-label="Open listing"><ExternalLink className="h-4 w-4" /></a>
                )}
                <button type="button" className="icon-btn h-8 w-8 hover:!text-red-600" onClick={() => onChange(listings.filter((_, j) => j !== i))} aria-label="Remove listing"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-12">
              <Field label="Platform" className={l.platform === 'other' ? 'sm:col-span-3' : 'sm:col-span-4'}>
                <Select value={l.platform} onChange={(e) => setRow(i, { platform: e.target.value })}>
                  {PLATFORMS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </Select>
              </Field>
              {l.platform === 'other' && (
                <Field label="Platform name" className="sm:col-span-3" error={errors[`name${i}`]}>
                  <Input value={l.customName} onChange={(e) => setRow(i, { customName: e.target.value })} placeholder="e.g. Snapdeal" error={errors[`name${i}`]} />
                </Field>
              )}
              <Field label={`Selling price (${currency})`} className={l.platform === 'other' ? 'sm:col-span-3' : 'sm:col-span-4'} error={errors[`price${i}`]}>
                <Input type="number" min="0" step="0.01" inputMode="decimal" value={l.price ?? ''} onChange={(e) => setRow(i, { price: e.target.value })} placeholder="e.g. 7499" error={errors[`price${i}`]} />
              </Field>
              <Field label="MRP (optional)" className={l.platform === 'other' ? 'sm:col-span-3' : 'sm:col-span-4'} error={errors[`mrp${i}`]}>
                <Input type="number" min="0" step="0.01" inputMode="decimal" value={l.mrp ?? ''} onChange={(e) => setRow(i, { mrp: e.target.value })} placeholder="Strike-through price" error={errors[`mrp${i}`]} />
              </Field>
              <Field label="Product link" className="sm:col-span-8" error={errors[`url${i}`] || errors[`row${i}`]}>
                <Input type="url" value={l.url} onChange={(e) => setRow(i, { url: e.target.value })} placeholder="https://www.amazon.in/dp/…" error={errors[`url${i}`] || errors[`row${i}`]} />
              </Field>
              <Field label="Price checked on" className="sm:col-span-4">
                <Input type="date" value={(l.updatedAt || '').slice(0, 10)} onChange={(e) => onChange(listings.map((x, j) => (j === i ? { ...x, updatedAt: e.target.value } : x)))} />
              </Field>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => onChange([...listings, blankListing(listings.map((l) => l.platform))])}
        className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-walnut-300 px-4 py-2 text-sm font-semibold text-walnut-700 hover:bg-cream-100"
      >
        <Plus className="h-4 w-4" /> Add marketplace listing
      </button>
    </div>
  );
}
