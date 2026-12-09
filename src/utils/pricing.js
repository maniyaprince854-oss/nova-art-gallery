// Quantity (bulk) pricing and delivery charge calculations shared by admin and website.

const num = (v) => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? null : Number(v));

/** Clean tier list: valid rows only, sorted by quantity, one price per quantity. */
export function normalizeTiers(tiers) {
  if (!Array.isArray(tiers)) return [];
  const map = new Map();
  tiers.forEach((t) => {
    const minQty = Math.floor(num(t?.minQty) ?? 0);
    const price = num(t?.price);
    if (minQty >= 1 && price !== null && price >= 0) map.set(minQty, price);
  });
  return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([minQty, price]) => ({ minQty, price }));
}

/**
 * All price bands for a product, starting at its minimum order quantity.
 * The base price covers MOQ up to the first tier; each tier runs until the next one.
 * Returns [{ from, to (null = and above), price }]
 */
export function priceBands(product) {
  const moq = Math.max(1, Number(product.moq) || 1);
  const tiers = normalizeTiers(product.priceTiers).filter((t) => t.minQty > moq);
  const rows = [];
  if (product.price !== null && product.price !== undefined) rows.push({ from: moq, price: Number(product.price) });
  tiers.forEach((t) => rows.push({ from: t.minQty, price: t.price }));
  // A tier at exactly MOQ (or below) replaces the base price.
  const atMoq = normalizeTiers(product.priceTiers).filter((t) => t.minQty <= moq).pop();
  if (atMoq) {
    if (rows[0]?.from === moq) rows[0] = { from: moq, price: atMoq.price };
    else rows.unshift({ from: moq, price: atMoq.price });
  }
  return rows.map((r, i) => ({ ...r, to: rows[i + 1] ? rows[i + 1].from - 1 : null }));
}

export const hasBulkPricing = (product) => priceBands(product).length > 1;

/** Price per piece for a given quantity, or null when price is on request. */
export function unitPriceFor(product, qty) {
  const bands = priceBands(product);
  if (!bands.length) return null;
  let price = bands[0].price;
  bands.forEach((b) => { if (qty >= b.from) price = b.price; });
  return price;
}

/** Lowest per-piece price across all bands (for "from ₹X" labels). */
export function lowestPrice(product) {
  const bands = priceBands(product);
  return bands.length ? Math.min(...bands.map((b) => b.price)) : null;
}

export const bandLabel = (b) => (b.to === null ? `${b.from}+ pcs` : b.from === b.to ? `${b.from} pcs` : `${b.from} – ${b.to} pcs`);

/* ---------------------------------------------------------------- delivery */

export const DELIVERY_MODES = [
  { value: 'standard', label: 'Use standard delivery rates' },
  { value: 'custom', label: 'Custom courier charge for this product' },
  { value: 'free', label: 'Free delivery' },
  { value: 'quote', label: 'Delivery quoted on enquiry' },
];

export const EMPTY_DELIVERY = { mode: 'standard', charge: '', chargeType: 'order', note: '' };

export function normalizeDelivery(d) {
  const mode = DELIVERY_MODES.some((m) => m.value === d?.mode) ? d.mode : 'standard';
  return {
    mode,
    charge: num(d?.charge),
    chargeType: d?.chargeType === 'piece' ? 'piece' : 'order',
    note: typeof d?.note === 'string' ? d.note : '',
  };
}

export function normalizeDeliveryOptions(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((o) => o && String(o.name || '').trim())
    .map((o, i) => ({
      id: o.id || `opt-${i}`,
      name: String(o.name).trim(),
      price: num(o.price),
      chargeType: o.chargeType === 'piece' ? 'piece' : 'order',
      time: String(o.time || '').trim(),
    }));
}

/**
 * Delivery charge for an order.
 * Returns { amount: number|null, label, quote: bool, free: bool }
 */
export function deliveryCharge({ product, settings, optionId, qty, subtotal }) {
  const d = normalizeDelivery(product.delivery);
  if (d.mode === 'free') return { amount: 0, free: true, label: 'Free delivery' };
  if (d.mode === 'quote') return { amount: null, quote: true, label: 'Quoted on enquiry' };

  if (d.mode === 'custom' && d.charge !== null) {
    // Product-specific courier charge: never waived by the free-delivery threshold.
    return { amount: d.chargeType === 'piece' ? d.charge * qty : d.charge, label: 'Courier charge' };
  }
  const options = normalizeDeliveryOptions(settings.deliveryOptions);
  const opt = options.find((o) => o.id === optionId) || options[0];
  if (!opt) return { amount: null, quote: true, label: 'Quoted on enquiry' };
  if (opt.price === null) return { amount: null, quote: true, label: opt.name };
  const freeAbove = num(settings.freeDeliveryAbove);
  if (freeAbove !== null && subtotal !== null && subtotal >= freeAbove) return { amount: 0, free: true, label: opt.name };
  return { amount: opt.chargeType === 'piece' ? opt.price * qty : opt.price, label: opt.name };
}

/** Full estimate for a quantity + chosen delivery option. Prices may be hidden (showPrices off). */
export function quoteFor(product, settings, qty, optionId) {
  const unit = settings.showPrices ? unitPriceFor(product, qty) : null;
  const subtotal = unit === null ? null : unit * qty;
  const delivery = settings.showDelivery ? deliveryCharge({ product, settings, optionId, qty, subtotal }) : null;
  const total = subtotal !== null && delivery && delivery.amount !== null ? subtotal + delivery.amount : null;
  return { qty, unit, subtotal, delivery, total };
}

/** WhatsApp / email message including quantity and estimate. */
export function orderEnquiryMessage(product, quote, fmt) {
  const lines = [`Hello, I am interested in ${product.name}, Product Code: ${product.sku}. Please share more information.`];
  lines.push('', `Quantity: ${quote.qty} pcs`);
  if (quote.unit !== null) lines.push(`Price per piece: ${fmt(quote.unit)}`, `Subtotal: ${fmt(quote.subtotal)}`);
  if (quote.delivery) {
    const d = quote.delivery;
    lines.push(`Delivery: ${d.label}${d.amount === null ? ' (please quote)' : d.free ? ' (free)' : ` (${fmt(d.amount)})`}`);
  }
  if (quote.total !== null) lines.push(`Estimated total: ${fmt(quote.total)}`);
  return lines.join('\n');
}
