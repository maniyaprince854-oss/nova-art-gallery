// Marketplace listings: where else a product is sold online, and for how much.
// Prices are entered by the admin (marketplaces don't allow automatic price reading).

export const PLATFORMS = [
  { id: 'amazon', name: 'Amazon', color: '#FF9900', text: '#131921' },
  { id: 'flipkart', name: 'Flipkart', color: '#2874F0', text: '#ffffff' },
  { id: 'meesho', name: 'Meesho', color: '#9F2089', text: '#ffffff' },
  { id: 'myntra', name: 'Myntra', color: '#FF3F6C', text: '#ffffff' },
  { id: 'pepperfry', name: 'Pepperfry', color: '#F16521', text: '#ffffff' },
  { id: 'urbanladder', name: 'Urban Ladder', color: '#2C2C2C', text: '#ffffff' },
  { id: 'jiomart', name: 'JioMart', color: '#0078AD', text: '#ffffff' },
  { id: 'indiamart', name: 'IndiaMART', color: '#2E3192', text: '#ffffff' },
  { id: 'etsy', name: 'Etsy', color: '#F1641E', text: '#ffffff' },
  { id: 'website', name: 'Our online store', color: '#5B3A29', text: '#ffffff' },
  { id: 'other', name: 'Other', color: '#8A7A6B', text: '#ffffff' },
];

export const platformById = (id) => PLATFORMS.find((p) => p.id === id) || PLATFORMS[PLATFORMS.length - 1];

export const listingName = (l) => (l.platform === 'other' && l.customName?.trim() ? l.customName.trim() : platformById(l.platform).name);

export const isHttpUrl = (v) => /^https?:\/\/[^\s.]+\.\S+/i.test(String(v || '').trim());

const num = (v) => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? null : Number(v));

export function normalizeListings(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((l) => l && (isHttpUrl(l.url) || num(l.price) !== null))
    .map((l, i) => ({
      id: l.id || `mkt-${i}`,
      platform: PLATFORMS.some((p) => p.id === l.platform) ? l.platform : 'other',
      customName: String(l.customName || '').trim(),
      price: num(l.price),
      mrp: num(l.mrp),
      url: isHttpUrl(l.url) ? String(l.url).trim() : '',
      updatedAt: l.updatedAt || null,
    }));
}

/** Listings sorted highest price first, with the highest one flagged. */
export function rankedListings(product) {
  const list = normalizeListings(product.marketplaces);
  const priced = list.filter((l) => l.price !== null).sort((a, b) => b.price - a.price);
  const unpriced = list.filter((l) => l.price === null);
  const highest = priced[0]?.price ?? null;
  return [...priced, ...unpriced].map((l) => ({ ...l, highest: l.price !== null && l.price === highest && priced.length > 1 }));
}

/** Most recent "price checked" date across listings. */
export function lastChecked(product) {
  const dates = normalizeListings(product.marketplaces).map((l) => l.updatedAt).filter(Boolean).sort();
  return dates[dates.length - 1] || null;
}
