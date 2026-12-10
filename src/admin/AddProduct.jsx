import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useBlocker } from 'react-router-dom';
import { ArrowLeft, Eye, RefreshCw, Save, X } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import useDraftImages from '../hooks/useDraftImages';
import ImageManager from './components/ImageManager';
import { PriceTiersEditor, ProductDeliveryEditor } from './components/PricingFields';
import MarketplaceEditor, { validateListings } from './components/MarketplaceEditor';
import Button from '../components/ui/Button';
import { Card, Field, Input, Select, Textarea, Toggle } from '../components/ui/Form';
import { EmptyState } from '../components/ui/Feedback';
import { EMPTY_PRODUCT } from '../storage/productStorage';
import { generateSku } from '../utils/helpers';
import { EMPTY_DELIVERY, normalizeDelivery, normalizeTiers } from '../utils/pricing';
import { normalizeListings } from '../utils/marketplaces';

const toForm = (p) => ({
  ...EMPTY_PRODUCT,
  ...p,
  dimensions: { ...EMPTY_PRODUCT.dimensions, ...(p?.dimensions || {}) },
  colours: p?.colours || [],
  price: p?.price ?? '',
  priceTiers: (p?.priceTiers || []).map((t) => ({ minQty: String(t.minQty), price: String(t.price) })),
  delivery: { ...EMPTY_DELIVERY, ...(p?.delivery || {}), charge: p?.delivery?.charge ?? '' },
  marketplaces: (p?.marketplaces || []).map((l) => ({ ...l, price: l.price ?? '', mrp: l.mrp ?? '' })),
});

function ColourInput({ value, onChange }) {
  const [text, setText] = useState('');
  const add = () => {
    const parts = text.split(',').map((s) => s.trim()).filter(Boolean).filter((c) => !value.includes(c));
    if (parts.length) onChange([...value, ...parts]);
    setText('');
  };
  return (
    <div className="rounded-xl border border-walnut-200 bg-white p-2 focus-within:ring-2 focus-within:ring-walnut-300">
      <div className="flex flex-wrap gap-1.5">
        {value.map((c) => (
          <span key={c} className="inline-flex items-center gap-1 rounded-full bg-cream-200 py-1 pl-3 pr-1.5 text-xs font-semibold text-walnut-800">
            {c}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== c))} className="rounded-full p-0.5 hover:bg-walnut-200" aria-label={`Remove ${c}`}><X className="h-3 w-3" /></button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
            if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={add}
          placeholder={value.length ? 'Add another…' : 'Type a colour and press Enter'}
          className="min-w-[160px] flex-1 bg-transparent px-1.5 py-1 text-sm focus:outline-none"
        />
      </div>
    </div>
  );
}

export default function AddProduct() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const { products, categories, saveProduct, settings } = useCatalogue();
  const existing = isEdit ? products.find((p) => p.id === id) : null;
  usePageTitle(isEdit ? 'Edit Product' : 'Add Product');

  const drafts = useDraftImages();
  const [form, setForm] = useState(() => toForm(existing || {}));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [skuTouched, setSkuTouched] = useState(isEdit);
  const [dirty, setDirty] = useState(false);
  const saved = useRef(false);
  const loadedId = useRef(existing?.id);

  // When editing and the product loads/changes (e.g. after navigation), sync the form once.
  useEffect(() => {
    if (existing && loadedId.current !== existing.id) {
      loadedId.current = existing.id;
      setForm(toForm(existing));
      setDirty(false);
    }
  }, [existing]);

  const update = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
  };
  const set = (k) => (e) => update({ [k]: e.target.value });
  const setDim = (k) => (e) => update({ dimensions: { ...form.dimensions, [k]: e.target.value } });

  const selectedCategory = categories.find((c) => c.id === form.categoryId);

  // Auto-generate SKU from the category unless the admin has typed one.
  useEffect(() => {
    if (!skuTouched && selectedCategory) {
      setForm((f) => ({ ...f, sku: generateSku(selectedCategory.name, products, id) }));
    }
  }, [selectedCategory, skuTouched, products, id]);

  // Warn about unsaved changes on in-app navigation and on tab close.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !saved.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    confirm({ title: 'Discard changes?', message: 'You have unsaved changes to this product. Leave without saving?', confirmText: 'Discard changes', danger: true })
      .then((ok) => (ok ? blocker.proceed() : blocker.reset()));
  }, [blocker, confirm]);
  useEffect(() => {
    const h = (e) => { if (dirty && !saved.current) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Product name is required';
    else if (form.name.trim().length > 120) e.name = 'Keep the name under 120 characters';
    if (!form.categoryId) e.categoryId = 'Please choose a category';
    const sku = form.sku.trim().toUpperCase();
    if (!sku) e.sku = 'Product code is required';
    else if (!/^[A-Z0-9][A-Z0-9-_/.]*$/.test(sku)) e.sku = 'Use letters, numbers and dashes only';
    else if (products.some((p) => p.id !== id && p.sku.toUpperCase() === sku)) e.sku = 'This product code is already used by another product';
    if (form.price !== '' && form.price !== null && (isNaN(Number(form.price)) || Number(form.price) < 0)) e.price = 'Enter a valid price (or leave empty)';
    if (!Number.isInteger(Number(form.moq)) || Number(form.moq) < 1) e.moq = 'Minimum order must be a whole number of at least 1';
    const qtys = form.priceTiers.map((t) => Number(t.minQty));
    if (form.priceTiers.some((t) => t.minQty === '' || !Number.isInteger(Number(t.minQty)) || Number(t.minQty) < 1)) e.priceTiers = 'Each rate needs a whole-number quantity (1 or more)';
    else if (form.priceTiers.some((t) => t.price === '' || isNaN(Number(t.price)) || Number(t.price) < 0)) e.priceTiers = 'Each rate needs a valid price per piece';
    else if (new Set(qtys).size !== qtys.length) e.priceTiers = 'Two rates use the same quantity — each quantity must be different';
    const mkt = validateListings(form.marketplaces);
    if (Object.keys(mkt).length) e.marketplaces = mkt;
    if (form.delivery.mode === 'custom' && (form.delivery.charge === '' || form.delivery.charge === null || isNaN(Number(form.delivery.charge)) || Number(form.delivery.charge) < 0)) e.deliveryCharge = 'Enter the courier charge';
    return e;
  };

  const submit = async (ev, statusOverride) => {
    ev?.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      toast.error('Please fix the highlighted fields.');
      const first = document.querySelector('[data-error="true"]');
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        id: existing?.id,
        createdAt: existing?.createdAt,
        price: form.price === '' ? null : Number(form.price),
        moq: Number(form.moq),
        priceTiers: normalizeTiers(form.priceTiers),
        delivery: normalizeDelivery(form.delivery),
        marketplaces: normalizeListings(form.marketplaces),
        status: statusOverride || form.status,
      };
      const savedProduct = await saveProduct(payload);
      drafts.commit();
      saved.current = true;
      toast.success(isEdit ? 'Product updated' : `Product “${savedProduct.name}” created`);
      navigate('/admin/products');
    } catch (err) {
      toast.error(`Could not save: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const categoryOptions = useMemo(() => categories, [categories]);

  if (isEdit && !existing) {
    return <EmptyState title="Product not found" message="It may have been deleted." action={<Button to="/admin/products">Back to products</Button>} />;
  }
  if (!categories.length) {
    return (
      <EmptyState
        title="Create a category first"
        message="Every product belongs to a category. Add at least one category before adding products."
        action={<Button to="/admin/categories?new=1">Add category</Button>}
      />
    );
  }

  const err = (k) => ({ error: errors[k], 'data-error': errors[k] ? 'true' : undefined });

  return (
    <form onSubmit={submit} noValidate className="space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-charcoal-muted hover:text-walnut-700"><ArrowLeft className="h-4 w-4" /> Products</Link>
          <h2 className="mt-1 font-display text-3xl font-semibold">{isEdit ? `Edit: ${existing.name}` : 'Add new product'}</h2>
        </div>
        {isEdit && (
          <Button variant="outline" icon={Eye} href={`/products/${id}?preview=1`} target="_blank" rel="noreferrer">Preview</Button>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Basic information">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Product name" required error={errors.name} className="sm:col-span-2" htmlFor="p-name">
                <Input id="p-name" value={form.name} onChange={set('name')} placeholder="e.g. Sheesham Dining Chair" {...err('name')} />
              </Field>
              <Field label="Category" required error={errors.categoryId} htmlFor="p-cat">
                <Select id="p-cat" value={form.categoryId} onChange={set('categoryId')} {...err('categoryId')}>
                  <option value="">Select a category…</option>
                  {categoryOptions.map((c) => <option key={c.id} value={c.id}>{c.name}{c.status !== 'active' ? ' (inactive)' : ''}</option>)}
                </Select>
              </Field>
              <Field label="Product code / SKU" required error={errors.sku} hint={skuTouched ? 'Custom code' : 'Auto-generated from category — edit to customise'} htmlFor="p-sku">
                <div className="flex gap-2">
                  <Input id="p-sku" value={form.sku} onChange={(e) => { setSkuTouched(true); update({ sku: e.target.value.toUpperCase() }); }} className="font-mono" placeholder="WF-001" {...err('sku')} />
                  <button
                    type="button"
                    title="Regenerate code"
                    className="icon-btn h-[42px] w-[42px] shrink-0 border border-walnut-200 bg-white"
                    onClick={() => { setSkuTouched(false); if (selectedCategory) update({ sku: generateSku(selectedCategory.name, products, id) }); }}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>
              </Field>
              <Field label="Short description" className="sm:col-span-2" hint={`${form.shortDescription.length}/200 — shown on product cards and at the top of the product page`} htmlFor="p-short">
                <Textarea id="p-short" rows={2} maxLength={200} value={form.shortDescription} onChange={set('shortDescription')} />
              </Field>
              <Field label="Full description" className="sm:col-span-2" hint="Use blank lines to separate paragraphs" htmlFor="p-desc">
                <Textarea id="p-desc" rows={7} value={form.description} onChange={set('description')} />
              </Field>
            </div>
          </Card>

          <Card title="Product images" description="The primary image is used on product cards. Drag thumbnails or use the arrows to reorder.">
            <ImageManager
              images={form.images}
              primaryImageId={form.primaryImageId}
              onChange={(v) => update(v)}
              onUploaded={drafts.track}
              onRemoved={drafts.discard}
            />
          </Card>

          <Card title="Specifications">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Wood type" htmlFor="p-wood">
                <Input id="p-wood" list="wood-types" value={form.woodType} onChange={set('woodType')} placeholder="e.g. Sheesham" />
                <datalist id="wood-types">
                  {[...new Set(products.map((p) => p.woodType).filter(Boolean))].map((w) => <option key={w} value={w} />)}
                </datalist>
              </Field>
              <Field label="Finish / polish" htmlFor="p-finish"><Input id="p-finish" value={form.finish} onChange={set('finish')} placeholder="e.g. Natural matte PU" /></Field>
              <Field label="Weight" htmlFor="p-weight"><Input id="p-weight" value={form.weight} onChange={set('weight')} placeholder="e.g. 7.5 kg" /></Field>
              <Field label="Length" htmlFor="p-len"><Input id="p-len" value={form.dimensions.length} onChange={setDim('length')} placeholder="e.g. 45 cm" /></Field>
              <Field label="Width" htmlFor="p-wid"><Input id="p-wid" value={form.dimensions.width} onChange={setDim('width')} placeholder="e.g. 50 cm" /></Field>
              <Field label="Height" htmlFor="p-hei"><Input id="p-hei" value={form.dimensions.height} onChange={setDim('height')} placeholder="e.g. 92 cm" /></Field>
              <Field label="Available colours" className="sm:col-span-2 lg:col-span-3" hint="Press Enter or comma after each colour">
                <ColourInput value={form.colours} onChange={(colours) => update({ colours })} />
              </Field>
            </div>
          </Card>

          <Card
            title="Sold on other platforms"
            description="Show customers what this product costs on Amazon, Flipkart and other marketplaces. Update the prices whenever they change."
          >
            <MarketplaceEditor listings={form.marketplaces} onChange={(marketplaces) => update({ marketplaces })} currency={settings.currency} errors={errors.marketplaces} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Visibility">
            <div className="space-y-3">
              <Field label="Status" htmlFor="p-status">
                <Select id="p-status" value={form.status} onChange={set('status')}>
                  <option value="published">Visible on website</option>
                  <option value="draft">Hidden (draft) — customers can't see it</option>
                </Select>
              </Field>
              <Toggle id="p-featured" label="Featured product" description="Show on the homepage featured section" checked={form.featured} onChange={(v) => update({ featured: v })} />
            </div>
          </Card>

          <Card title="Pricing & ordering">
            <div className="space-y-4">
              <Field label="Price per piece (optional)" error={errors.price} hint="Base price at the minimum order. Leave empty for “Price on request”" htmlFor="p-price">
                <Input id="p-price" type="number" min="0" step="0.01" inputMode="decimal" value={form.price ?? ''} onChange={set('price')} placeholder="0.00" {...err('price')} />
              </Field>
              <Field label="Minimum order quantity" error={errors.moq} htmlFor="p-moq">
                <Input id="p-moq" type="number" min="1" step="1" inputMode="numeric" value={form.moq} onChange={set('moq')} {...err('moq')} />
              </Field>
              <div className="border-t border-walnut-100 pt-4">
                <PriceTiersEditor
                  tiers={form.priceTiers}
                  onChange={(priceTiers) => update({ priceTiers })}
                  basePrice={form.price}
                  moq={form.moq}
                  currency={settings.currency}
                  error={errors.priceTiers}
                />
              </div>
              <div className="border-t border-walnut-100 pt-4">
                <Toggle id="p-custom" label="Customisation available" description="Size, wood, finish or branding on request" checked={form.customisable} onChange={(v) => update({ customisable: v })} />
              </div>
            </div>
          </Card>

          <Card title="Delivery & courier">
            <ProductDeliveryEditor value={form.delivery} onChange={(delivery) => update({ delivery })} currency={settings.currency} error={errors.deliveryCharge} />
          </Card>
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-walnut-100 bg-white/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-end gap-2 px-4 py-3 sm:px-6 lg:px-8">
          {dirty && <span className="mr-auto hidden text-xs font-medium text-amber-700 sm:block">Unsaved changes</span>}
          <Button variant="ghost" to="/admin/products">Cancel</Button>
          {form.status !== 'published' && (
            <Button variant="outline" onClick={(e) => submit(e, 'published')} loading={saving}>Save & make visible</Button>
          )}
          <Button type="submit" icon={Save} loading={saving}>{isEdit ? 'Save changes' : 'Save product'}</Button>
        </div>
      </div>
    </form>
  );
}
