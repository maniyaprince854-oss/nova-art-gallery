import { db, STORES, clearAllStores } from './database';
import { saveImage, clearImageCache, deleteImages } from './imageStorage';
import { DEFAULT_SETTINGS, saveSettings, markSeeded, loadSettings } from './settingsStorage';
import { productSvg, sceneSvg, svgToBlob } from '../utils/sampleArt';
import { uid } from '../utils/helpers';
import { autoFrame, IMAGE_PRESETS } from '../utils/imageProcessing';

const CATEGORIES = [
  {
    key: 'furniture', name: 'Wooden Furniture', slug: 'wooden-furniture',
    description: 'Solid hardwood chairs, tables and stools built with traditional joinery for homes, cafés and hotels.',
    cover: [['table', 800, 860, 1.05], ['chair', 330, 860, 0.85], ['stool', 1270, 860, 0.8]], wood: 'sheesham', bg: 'sand',
  },
  {
    key: 'decor', name: 'Wooden Home Decor', slug: 'wooden-home-decor',
    description: 'Wall clocks, floating shelves and accent pieces that bring natural warmth to any interior.',
    cover: [['clock', 520, 760, 0.95], ['shelf', 1120, 880, 0.9]], wood: 'walnut', bg: 'stone',
  },
  {
    key: 'kitchen', name: 'Wooden Kitchen Products', slug: 'wooden-kitchen-products',
    description: 'Food-safe serving bowls, chopping boards and utensils finished with natural oils.',
    cover: [['board', 640, 860, 1], ['bowl', 1080, 860, 0.8], ['spoons', 820, 990, 0.6]], wood: 'acacia', bg: 'cream',
  },
  {
    key: 'handicrafts', name: 'Wooden Handicrafts', slug: 'wooden-handicrafts',
    description: 'Hand-carved boxes, vases and keepsakes made by master artisans using age-old techniques.',
    cover: [['box', 600, 860, 1], ['vase', 1100, 860, 0.85]], wood: 'rosewood', bg: 'clay',
  },
  {
    key: 'storage', name: 'Wooden Storage', slug: 'wooden-storage',
    description: 'Crates, cabinets and organisers that combine sturdy construction with timeless good looks.',
    cover: [['cabinet', 560, 860, 0.95], ['crate', 1100, 860, 0.75]], wood: 'oak', bg: 'sage',
  },
];

const PRODUCTS = [
  {
    cat: 'furniture', kind: 'chair', wood: 'sheesham', bg: 'sand', sku: 'WF-001',
    name: 'Sheesham Slat-Back Dining Chair', woodType: 'Sheesham (Indian Rosewood)',
    short: 'A sturdy slat-back dining chair with a hand-rubbed honey finish.',
    description: 'Crafted from kiln-dried solid sheesham, this dining chair pairs four vertical back slats with a contoured seat for all-day comfort. Mortise-and-tenon joints and a lower stretcher rail give it exceptional rigidity, making it ideal for both homes and busy restaurants.\n\nEach chair is hand-sanded through five grits and sealed with a durable melamine lacquer that resists spills and scratches.',
    dims: ['45 cm', '50 cm', '92 cm'], weight: '7.5 kg', finish: 'Honey melamine lacquer', colours: ['Honey', 'Walnut', 'Natural'],
    price: 6800, moq: 10, customisable: true, featured: true,
  },
  {
    cat: 'furniture', kind: 'table', wood: 'mango', bg: 'stone', sku: 'WF-002',
    name: 'Mango Wood Coffee Table', woodType: 'Mango Wood',
    short: 'Low-profile coffee table with tapered legs and a lower display shelf.',
    description: 'A generous mango wood top with a softly bevelled edge sits on four tapered legs joined by a lower shelf for books and baskets. Mango wood is a sustainable hardwood harvested from fruit-bearing trees at the end of their productive life.\n\nAvailable in custom sizes and finishes for hospitality projects.',
    dims: ['120 cm', '60 cm', '45 cm'], weight: '22 kg', finish: 'Natural matte PU', colours: ['Natural', 'Smoked Grey', 'Dark Walnut'],
    price: 18500, moq: 5, customisable: true, featured: true,
  },
  {
    cat: 'furniture', kind: 'stool', wood: 'teak', bg: 'cream', sku: 'WF-003',
    name: 'Teak Round Bar Stool', woodType: 'Teak',
    short: 'Counter-height stool with splayed legs and a footrest ring.',
    description: 'Turned from premium teak, this bar stool features a thick round seat, three splayed legs for stability and a footrest rail. Teak’s natural oils make it resistant to moisture — perfect for kitchens and café counters.',
    dims: ['38 cm', '38 cm', '66 cm'], weight: '5.2 kg', finish: 'Teak oil', colours: ['Natural Teak'],
    price: 4200, moq: 12, customisable: false, featured: false,
  },
  {
    cat: 'decor', kind: 'clock', wood: 'walnut', bg: 'stone', sku: 'WHD-001',
    name: 'Walnut Minimal Wall Clock', woodType: 'Black Walnut',
    short: 'A 40 cm statement wall clock with a silent sweep movement.',
    description: 'A solid walnut ring frames a cream dial with bold hour markers and hand-finished hands. Fitted with a silent, non-ticking quartz movement, it is as calm as it is beautiful.',
    dims: ['40 cm', '4 cm', '40 cm'], weight: '1.4 kg', finish: 'Clear satin lacquer', colours: ['Walnut / Cream', 'Walnut / Black'],
    price: 2450, moq: 25, customisable: true, featured: true,
  },
  {
    cat: 'decor', kind: 'shelf', wood: 'oak', bg: 'sage', sku: 'WHD-002',
    name: 'Oak Floating Wall Shelf Set', woodType: 'White Oak',
    short: 'Set of two floating shelves with concealed steel brackets.',
    description: 'Clean-lined oak shelves that appear to float on the wall. Each shelf conceals a heavy-duty steel bracket that supports up to 15 kg. Supplied as a pair with all fixings.',
    dims: ['80 cm', '20 cm', '4 cm'], weight: '4.8 kg (pair)', finish: 'Hardwax oil', colours: ['Natural Oak', 'Whitewash'],
    price: 3600, moq: 20, customisable: true, featured: false,
  },
  {
    cat: 'kitchen', kind: 'bowl', wood: 'acacia', bg: 'cream', sku: 'WKP-001',
    name: 'Acacia Wood Salad Bowl', woodType: 'Acacia',
    short: 'Hand-turned serving bowl finished with food-safe mineral oil.',
    description: 'Turned from a single block of acacia, this generous bowl shows off rich contrasting grain. Finished with food-grade mineral oil and beeswax, it is perfect for salads, fruit and bread.\n\nHand wash only. Re-oil occasionally to maintain its lustre.',
    dims: ['30 cm', '30 cm', '12 cm'], weight: '1.1 kg', finish: 'Food-safe mineral oil', colours: ['Natural Acacia'],
    price: 1650, moq: 50, customisable: false, featured: true,
  },
  {
    cat: 'kitchen', kind: 'board', wood: 'teak', bg: 'sand', sku: 'WKP-002',
    name: 'Teak End-Grain Chopping Board', woodType: 'Teak',
    short: 'Knife-friendly end-grain board with an integrated handle.',
    description: 'Laminated from end-grain teak blocks, this chopping board is gentle on knife edges and naturally self-healing. A carved handle makes it double as a serving board.',
    dims: ['45 cm', '30 cm', '3.5 cm'], weight: '2.6 kg', finish: 'Food-safe board oil', colours: ['Natural Teak'],
    price: 2200, moq: 30, customisable: true, featured: false,
  },
  {
    cat: 'kitchen', kind: 'spoons', wood: 'pine', bg: 'sage', sku: 'WKP-003',
    name: 'Neem Wood Utensil Set (3 pcs)', woodType: 'Neem',
    short: 'Spoon, slotted spatula and turner — naturally antibacterial.',
    description: 'A three-piece cooking set carved from neem wood, prized for its natural antibacterial properties. Safe for non-stick cookware and heat resistant.',
    dims: ['30 cm', '6 cm', '1 cm'], weight: '0.25 kg', finish: 'Unfinished / raw', colours: ['Natural'],
    price: 650, moq: 100, customisable: true, featured: false,
  },
  {
    cat: 'handicrafts', kind: 'box', wood: 'rosewood', bg: 'clay', sku: 'WH-001',
    name: 'Hand-Carved Rosewood Jewellery Box', woodType: 'Rosewood',
    short: 'Intricately carved keepsake box with a velvet-lined interior.',
    description: 'Carved by master artisans in Saharanpur, this jewellery box features a traditional floral rosette, a hinged lid with brass clasp and a soft velvet lining. A treasured gift for any occasion.',
    dims: ['25 cm', '15 cm', '10 cm'], weight: '0.9 kg', finish: 'Hand-polished shellac', colours: ['Rosewood', 'Ebony'],
    price: 1950, moq: 25, customisable: true, featured: true,
  },
  {
    cat: 'handicrafts', kind: 'vase', wood: 'mango', bg: 'stone', sku: 'WH-002',
    name: 'Carved Mango Wood Vase', woodType: 'Mango Wood',
    short: 'Sculptural vase with hand-carved bands and dot detailing.',
    description: 'A sculptural accent piece turned on the lathe and finished with hand-carved bands. Suitable for dried flowers or as a standalone décor object.',
    dims: ['18 cm', '18 cm', '40 cm'], weight: '1.6 kg', finish: 'Wax polish', colours: ['Natural', 'Charcoal'],
    price: 1450, moq: 30, customisable: false, featured: false,
  },
  {
    cat: 'storage', kind: 'crate', wood: 'pine', bg: 'sand', sku: 'WS-001',
    name: 'Pine Slatted Storage Crate', woodType: 'Pine',
    short: 'Stackable crate with cut-out handles for pantry or shelf storage.',
    description: 'A rustic, stackable crate built from planed pine slats with reinforced corner posts and cut-out carrying handles. Great for retail display, pantry storage or toy organisation.',
    dims: ['50 cm', '35 cm', '30 cm'], weight: '3.2 kg', finish: 'Light stain', colours: ['Natural', 'Whitewash', 'Antique'],
    price: null, moq: 50, customisable: true, featured: false,
  },
  {
    cat: 'storage', kind: 'cabinet', wood: 'oak', bg: 'stone', sku: 'WS-002',
    name: 'Oak Two-Door Bookcase Cabinet', woodType: 'Oak',
    short: 'Open bookshelves above, closed cabinet storage below.',
    description: 'A versatile oak bookcase with two adjustable open shelves and a two-door cabinet below. Solid oak frame with veneered panels, finished in a durable satin lacquer.',
    dims: ['90 cm', '40 cm', '180 cm'], weight: '48 kg', finish: 'Satin PU lacquer', colours: ['Natural Oak', 'Walnut'],
    price: 32000, moq: 2, customisable: true, featured: true,
  },
];

// Demo bulk rates + delivery so the pricing features are visible out of the box.
const round10 = (n) => Math.round(n / 10) * 10;
function demoTiers(p) {
  if (p.price === null) return [];
  return [
    { minQty: p.moq * 5, price: round10(p.price * 0.93) },
    { minQty: p.moq * 10, price: round10(p.price * 0.86) },
  ];
}
const DEMO_DELIVERY = {
  'WF-002': { mode: 'custom', charge: 900, chargeType: 'piece', note: 'Ships fully assembled in a wooden crate.' },
  'WS-002': { mode: 'quote', note: 'Large item — transport is arranged per order.' },
  'WKP-003': { mode: 'free', note: 'Free shipping on all utensil sets.' },
};
const demoDelivery = (sku) => ({ mode: 'standard', charge: null, chargeType: 'order', note: '', ...(DEMO_DELIVERY[sku] || {}) });

// Demo marketplace listings (sample prices — replace with your real listings).
const mktSearch = {
  amazon: (q) => `https://www.amazon.in/s?k=${encodeURIComponent(q)}`,
  flipkart: (q) => `https://www.flipkart.com/search?q=${encodeURIComponent(q)}`,
  pepperfry: (q) => `https://www.pepperfry.com/site_product/search?q=${encodeURIComponent(q)}`,
  meesho: (q) => `https://www.meesho.com/search?q=${encodeURIComponent(q)}`,
};
const DEMO_MARKETPLACES = {
  'WF-001': [['amazon', 8499, 11999], ['flipkart', 7999, 11999], ['pepperfry', 8999, null]],
  'WHD-001': [['amazon', 2999, 4499], ['flipkart', 3199, 4499]],
  'WKP-001': [['amazon', 1899, 2499], ['meesho', 1749, null], ['flipkart', 1949, 2499]],
  'WH-001': [['amazon', 2499, 3999]],
};
function demoMarketplaces(p) {
  const day = new Date().toISOString().slice(0, 10);
  return (DEMO_MARKETPLACES[p.sku] || []).map(([platform, price, mrp], i) => ({
    id: `mkt-${p.sku}-${i}`, platform, customName: '', price, mrp, url: mktSearch[platform](p.name), updatedAt: day,
  }));
}

const ALT_BG = { cream: 'sand', sand: 'stone', stone: 'cream', sage: 'stone', clay: 'cream' };

const store = (svg, name) => saveImage(svgToBlob(svg), name);

/**
 * Real sample photos live in /public/sample-photos (freely licensed, see credits.json).
 * Each one is framed to the exact display shape, just like an admin upload.
 * If a photo is missing or fails to load, the generated SVG artwork is used instead.
 */
async function loadPhoto(file, preset) {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}sample-photos/${file}`);
    const type = res.headers.get('content-type') || '';
    if (res.ok && type.startsWith('image/')) {
      const framed = await autoFrame(await res.blob(), preset, { fill: true });
      return await saveImage(framed, file);
    }
  } catch { /* missing or unreadable */ }
  return null;
}

async function photoOr(file, preset, fallbackSvg) {
  return (await loadPhoto(file, preset)) || store(fallbackSvg, file.replace(/\.jpg$/, '.svg'));
}

export async function seedDemoData() {
  clearImageCache();
  await clearAllStores();
  const base = Date.now();

  // Site imagery
  const heroImageId = await store(
    sceneSvg([['chair', 520, 830, 0.9], ['table', 960, 830, 1.0], ['vase', 860, 520, 0.38], ['bowl', 1080, 520, 0.3], ['stool', 1400, 830, 0.75]], { woodKey: 'walnut', backdrop: 'dusk', width: 1800, height: 1000 }),
    'hero.svg',
  );
  const aboutImageId = await photoOr(
    'about.jpg', IMAGE_PRESETS.about,
    sceneSvg([['cabinet', 520, 860, 0.95], ['crate', 1030, 860, 0.7], ['box', 1030, 600, 0.45]], { woodKey: 'teak', backdrop: 'sand', width: 1400, height: 1000, floorY: 860 }),
  );

  const catIds = {};
  const categories = [];
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    const imageId = await photoOr(`cat-${c.key}.jpg`, IMAGE_PRESETS.category, sceneSvg(c.cover, { woodKey: c.wood, backdrop: c.bg, width: 1600, height: 1100, floorY: 860 }));
    const id = uid('cat');
    catIds[c.key] = id;
    categories.push({
      id, name: c.name, slug: c.slug, description: c.description, imageId,
      displayOrder: i + 1, status: 'active',
      createdAt: new Date(base - (CATEGORIES.length - i) * 86400000 * 10).toISOString(),
    });
  }
  await db.putMany(STORES.categories, categories);

  const products = [];
  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    let images = [];
    for (let n = 1; n <= 3; n++) {
      const id = await loadPhoto(`${p.sku}-${n}.jpg`, IMAGE_PRESETS.product);
      if (id) images.push(id);
    }
    if (!images.length) {
      images = [
        await store(productSvg(p.kind, p.wood, p.bg, 'main'), `${p.sku}-1.svg`),
        await store(productSvg(p.kind, p.wood, ALT_BG[p.bg] || 'cream', 'alt'), `${p.sku}-2.svg`),
        await store(productSvg(p.kind, p.wood, p.bg, 'detail'), `${p.sku}-3.svg`),
      ];
    }
    const created = new Date(base - (PRODUCTS.length - i) * 86400000 * 2).toISOString();
    products.push({
      id: uid('prd'), name: p.name, sku: p.sku, categoryId: catIds[p.cat],
      shortDescription: p.short, description: p.description,
      images, primaryImageId: images[0], woodType: p.woodType,
      dimensions: { length: p.dims[0], width: p.dims[1], height: p.dims[2] },
      weight: p.weight, finish: p.finish, colours: p.colours, price: p.price, moq: p.moq,
      customisable: p.customisable, featured: p.featured, status: 'published',
      priceTiers: demoTiers(p), delivery: demoDelivery(p.sku), marketplaces: demoMarketplaces(p),
      createdAt: created, updatedAt: created,
    });
  }
  await db.putMany(STORES.products, products);

  saveSettings({ ...DEFAULT_SETTINGS, heroImageId, aboutImageId });
  markSeeded();
  localStorage.setItem(PHOTOS_KEY, '1');
  localStorage.setItem(PRICING_KEY, '1');
  localStorage.setItem(MKT_KEY, '1');
}

const PHOTOS_KEY = 'wc_sample_photos_v1';

/**
 * One-time upgrade for catalogues seeded before real photos existed:
 * swaps the generated SVG sample artwork for the real sample photos.
 * Only images that are still the untouched SVG samples are replaced, so anything
 * the admin uploaded or changed is left alone.
 */
export async function upgradeSamplePhotos() {
  if (localStorage.getItem(PHOTOS_KEY) === '1') return false;
  const [images, products, categories] = await Promise.all([
    db.getAll(STORES.images), db.getAll(STORES.products), db.getAll(STORES.categories),
  ]);
  const nameOf = Object.fromEntries(images.map((i) => [i.id, i.name || '']));
  const isSample = (id) => /\.svg$/i.test(nameOf[id] || '');
  const toDelete = [];
  let changed = false;

  for (const p of products) {
    if (!PRODUCTS.some((x) => x.sku === p.sku) || !p.images?.length || !p.images.every(isSample)) continue;
    const fresh = [];
    for (let n = 1; n <= 3; n++) {
      const id = await loadPhoto(`${p.sku}-${n}.jpg`, IMAGE_PRESETS.product);
      if (id) fresh.push(id);
    }
    if (!fresh.length) continue;
    toDelete.push(...p.images);
    await db.put(STORES.products, { ...p, images: fresh, primaryImageId: fresh[0] });
    changed = true;
  }

  for (const c of categories) {
    const def = CATEGORIES.find((x) => x.slug === c.slug);
    if (!def || (c.imageId && !isSample(c.imageId))) continue;
    const id = await loadPhoto(`cat-${def.key}.jpg`, IMAGE_PRESETS.category);
    if (!id) continue;
    if (c.imageId) toDelete.push(c.imageId);
    await db.put(STORES.categories, { ...c, imageId: id });
    changed = true;
  }

  const settings = loadSettings();
  if (!settings.aboutImageId || isSample(settings.aboutImageId)) {
    const id = await loadPhoto('about.jpg', IMAGE_PRESETS.about);
    if (id) {
      if (settings.aboutImageId) toDelete.push(settings.aboutImageId);
      saveSettings({ ...settings, aboutImageId: id });
      changed = true;
    }
  }

  await deleteImages(toDelete);
  localStorage.setItem(PHOTOS_KEY, '1');
  return changed;
}

const PRICING_KEY = 'wc_demo_pricing_v1';

/** One-time: give untouched demo products sample bulk rates and delivery settings. */
export async function upgradeDemoPricing() {
  if (localStorage.getItem(PRICING_KEY) === '1') return;
  const products = await db.getAll(STORES.products);
  for (const prod of products) {
    const def = PRODUCTS.find((x) => x.sku === prod.sku);
    if (!def || (Array.isArray(prod.priceTiers) && prod.priceTiers.length) || prod.delivery) continue;
    if (prod.price !== def.price || prod.moq !== def.moq) continue; // admin changed pricing — leave it
    await db.put(STORES.products, { ...prod, priceTiers: demoTiers(def), delivery: demoDelivery(def.sku) });
  }
  localStorage.setItem(PRICING_KEY, '1');
}

const MKT_KEY = 'wc_demo_marketplaces_v1';

/** One-time: add sample marketplace listings to demo products that have none. */
export async function upgradeDemoMarketplaces() {
  if (localStorage.getItem(MKT_KEY) === '1') return;
  const products = await db.getAll(STORES.products);
  for (const prod of products) {
    const def = PRODUCTS.find((x) => x.sku === prod.sku);
    if (!def || (Array.isArray(prod.marketplaces) && prod.marketplaces.length)) continue;
    const listings = demoMarketplaces(def);
    if (listings.length) await db.put(STORES.products, { ...prod, marketplaces: listings });
  }
  localStorage.setItem(MKT_KEY, '1');
}
