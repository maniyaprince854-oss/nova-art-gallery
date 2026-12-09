export function uid(prefix = 'id') {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${Date.now().toString(36)}${rand}`;
}

export function slugify(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const cx = (...classes) => classes.filter(Boolean).join(' ');

export function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatPrice(price, currency = 'INR') {
  if (price === null || price === undefined || price === '' || isNaN(Number(price))) return null;
  try {
    const n = Number(price);
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : undefined, {
      style: 'currency', currency, minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `${currency} ${Number(price).toLocaleString()}`;
  }
}

/** Two/three-letter prefix from a category name, e.g. "Wooden Home Decor" -> "WHD". */
export function skuPrefix(name = '') {
  const words = name.replace(/[^a-zA-Z ]/g, ' ').split(/\s+/).filter(Boolean);
  if (!words.length) return 'WP';
  const letters = words.length === 1 ? words[0].slice(0, 2) : words.slice(0, 3).map((w) => w[0]).join('');
  return letters.toUpperCase();
}

export function generateSku(categoryName, products, excludeId) {
  const prefix = skuPrefix(categoryName);
  const taken = new Set(products.filter((p) => p.id !== excludeId).map((p) => (p.sku || '').toUpperCase()));
  let max = 0;
  for (const sku of taken) {
    const m = sku.match(new RegExp(`^${prefix}-(\\d+)$`));
    if (m) max = Math.max(max, Number(m[1]));
  }
  let n = max + 1;
  let sku;
  do {
    sku = `${prefix}-${String(n).padStart(3, '0')}`;
    n += 1;
  } while (taken.has(sku));
  return sku;
}

export function whatsappLink(number, message) {
  const digits = String(number || '').replace(/\D/g, '');
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return digits ? `https://wa.me/${digits}${text}` : `https://wa.me/${text}`;
}

export function productEnquiryMessage(product) {
  return `Hello, I am interested in ${product.name}, Product Code: ${product.sku}. Please share more information.`;
}

export function formatDimensions(d = {}) {
  const parts = [d.length, d.width, d.height].filter((v) => v !== '' && v !== null && v !== undefined);
  return parts.length ? parts.join(' × ') : '';
}

export function interpolateYear(text = '') {
  return text.replace(/\{year\}/g, String(new Date().getFullYear()));
}

export function formatBytes(bytes = 0) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
}

export const telLink = (phone = '') => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** Natural product-code order: WF-2 before WF-10, case-insensitive. */
export const compareSku = (a, b) =>
  String(a?.sku || '').localeCompare(String(b?.sku || ''), undefined, { numeric: true, sensitivity: 'base' });
