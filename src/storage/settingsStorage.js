// Lightweight website settings live in localStorage. Images are referenced by id (IndexedDB).
const KEY = 'wc_settings_v1';

export const DEFAULT_SETTINGS = {
  companyName: 'Nova Art Gallery',
  tagline: 'Wooden Products Manufacturer',
  logoImageId: '',
  faviconImageId: '',
  heroHeading: 'Crafted with Wood. Designed to Last.',
  heroSubtitle:
    'For over two decades we have shaped sustainably sourced hardwoods into furniture, décor and kitchenware — built by hand, finished with care, and made to be part of your home for generations.',
  heroImageId: '',
  aboutHeading: 'A workshop where timber becomes heirloom',
  aboutDescription:
    'Nova Art Gallery is a family-run manufacturer of premium wooden products. From a single carpentry bench in 2003 we have grown into a 40,000 sq. ft. facility employing over 120 skilled artisans, supplying retailers, interior designers and hospitality brands across the world.',
  manufacturingInfo:
    'Our facility combines CNC precision with traditional joinery. Every piece is kiln-dried, hand-sanded through five grits and finished with food-safe oils or durable PU lacquers. We handle bulk orders, private labelling and fully custom designs from a single sketch.',
  craftsmanshipInfo:
    'Mortise-and-tenon joints, dovetailed drawers and hand-rubbed finishes — the details that make wood last a lifetime.',
  qualityInfo:
    'Every batch passes a 12-point inspection for moisture content, joint strength, finish and dimensional accuracy before it leaves our floor.',
  aboutImageId: '',
  stats: [
    { value: '20+', label: 'Years of craft' },
    { value: '120+', label: 'Skilled artisans' },
    { value: '35', label: 'Countries served' },
    { value: '1,500+', label: 'Designs produced' },
  ],
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'hello@novaartgallery.example',
  address: 'Plot 14, Artisan Industrial Estate, Saharanpur, Uttar Pradesh 247001, India',
  businessHours: 'Mon – Sat, 9:30 AM – 6:30 PM',
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  youtube: 'https://youtube.com/',
  footerDescription:
    'Manufacturer-direct wooden furniture, décor, kitchenware and handicrafts. Bulk orders and custom manufacturing welcome.',
  copyright: '© {year} Nova Art Gallery. All rights reserved.',
  seoTitle: 'Nova Art Gallery — Handcrafted Wooden Products',
  metaDescription:
    'Premium handcrafted wooden furniture, home décor, kitchen products and handicrafts direct from the manufacturer. Bulk and custom orders welcome.',
  showPrices: true,
  currency: 'INR',
  productsPerPage: 9,
  showMarketplacePrices: true,
  // Delivery & courier
  showDelivery: true,
  deliveryOptions: [
    { id: 'local', name: 'Local delivery (within city)', price: 300, chargeType: 'order', time: '1–3 days' },
    { id: 'courier', name: 'Standard courier (all India)', price: 650, chargeType: 'order', time: '5–8 days' },
    { id: 'express', name: 'Express courier', price: 1200, chargeType: 'order', time: '2–4 days' },
    { id: 'freight', name: 'Transport / freight (furniture & bulk)', price: null, chargeType: 'order', time: 'Quoted per order' },
  ],
  freeDeliveryAbove: 50000,
  deliveryNote: 'Courier charges are estimates. Final shipping cost depends on destination, weight and packing, and is confirmed before dispatch.',
};

/** One-time rename of the old demo brand ("Timbercraft Studio") to the current one. */
function migrateBrand(settings) {
  if (localStorage.getItem('wc_brand_v2') === '1') return settings;
  const out = { ...settings };
  for (const [k, v] of Object.entries(out)) {
    if (typeof v !== 'string') continue;
    out[k] = v
      .replace(/Timbercraft Studio — Wooden Products Catalogue/g, DEFAULT_SETTINGS.seoTitle)
      .replace(/Timbercraft Studio/g, DEFAULT_SETTINGS.companyName)
      .replace(/hello@timbercraft\.example/g, DEFAULT_SETTINGS.email);
  }
  localStorage.setItem(KEY, JSON.stringify(out));
  localStorage.setItem('wc_brand_v2', '1');
  return out;
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('corrupt');
    return migrateBrand({ ...DEFAULT_SETTINGS, ...parsed });
  } catch {
    console.warn('Settings were missing or corrupted — defaults restored.');
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}

export function clearSettings() {
  localStorage.removeItem(KEY);
}

const SEED_KEY = 'wc_seeded_v1';
export const isSeeded = () => localStorage.getItem(SEED_KEY) === '1';
export const markSeeded = () => localStorage.setItem(SEED_KEY, '1');
