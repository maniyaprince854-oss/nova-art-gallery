# Wooden Products Catalogue

A product catalogue website and admin panel for a wooden products manufacturer. It runs entirely in the browser: there is no backend and no hosting. All data is stored locally.

**Stack:** React 18 · Vite · Tailwind CSS · React Router · Lucide icons · IndexedDB and localStorage

## Getting started

```bash
npm install
npm run dev
```

- Public website: http://localhost:5180/
- Admin panel: http://localhost:5180/admin

## Live website (GitHub Pages)

- Live site: https://maniyaprince854-oss.github.io/nova-art-gallery/
- Admin on the live site: https://maniyaprince854-oss.github.io/nova-art-gallery/admin

**Publishing catalogue changes:** edit in the admin panel, then open **Admin → Publish Website** and press **Publish to website**. This commits `live/catalogue.json` and the photos in `live/images/` to the `gh-pages` branch through the GitHub API. Only new photos are uploaded. With "Publish automatically when I save" turned on (the default once a token is saved), every save goes live on its own a few seconds later. Visitors read the newest catalogue straight from GitHub, so there is no wait for the Pages rebuild. Returning visitors see their cached copy instantly while updates load in the background. The GitHub token is pasted once on that page and is stored only in that browser.

**Deploying code changes:** run `GH_TOKEN=<token> npm run deploy`. It builds the site and pushes it to `gh-pages` without touching `live/`.

When the app starts, it loads the newest published catalogue, unless the browser has unpublished admin edits. Those edits are never overwritten automatically.

The first time the app opens with nothing published, it fills the catalogue with **5 sample categories and 12 sample products**. They use real photographs from `public/sample-photos/`, which are freely licensed (CC0, CC BY or public domain, from Openverse and Wikimedia Commons). Author and license details for each photo are in `public/sample-photos/credits.json`. If a photo is missing, generated SVG artwork is used instead. To restore the sample data at any time, use **Admin → Settings → Reset demo data**.

## Features

### Public website
- **Home page (Collections):** a short welcome band, then every category straight away. Each category is shown as a large card with its cover image, product count and a preview strip of its real products. Clicking the card opens that category.
- **Category page (`/category/<slug>`):**
  - A banner with the category's image, name and description.
  - A bar of all categories to jump between them.
  - Every product in that category, in a grid of 2 columns on phones and 3 on desktop.
  - Search within the category, filter by wood type, and sort.
  - Links to other collections at the bottom.
- **All Products page:**
  - Search by name or product code.
  - Filter by category, wood type and whether the product is customisable.
  - Sort A→Z, Z→A, newest first or oldest first.
  - Switch between grid and list view.
  - "Load more" pagination.
  - Filters are kept in the URL, so a filtered view can be shared as a link.
- **Product details page:**
  - Image gallery with thumbnails, zoom on hover, a full-screen viewer (pinch-style zoom and drag) and swipe on mobile.
  - Full specifications.
  - WhatsApp enquiry with a pre-filled message, plus call, email and share-link buttons.
  - Related products.
- Floating WhatsApp button and a responsive mobile menu.

### Admin panel (`/admin`)
- **Dashboard:** live statistics, recently added products, products per category, and quick-add buttons.
- **Products:**
  - Add, edit, delete, duplicate and preview products. Preview also works for drafts.
  - Publish or unpublish, and mark as featured, directly from the table.
  - Search and filter by category, status or featured.
  - Product codes (SKUs) are generated from the category (for example `WF-004`) and can be edited. Each code must be unique.
  - Form validation, and a warning if you leave the page with unsaved changes.
- **Images:**
  - Upload several images at once by clicking or by drag and drop.
  - Files are checked for format and size.
  - **Every photo is framed before it is saved.** An editor shows the photo in the exact shape the website uses: 4:3 for products, 16:10 for category covers. You can choose to show the whole photo or fill the frame, zoom, drag to reposition and rotate. Empty space can be filled with an automatic matching colour, white, cream or a blurred copy of the photo. When uploading several photos, "Auto-fit remaining" frames all the rest automatically.
  - Each saved photo is exactly 1600 × 1200 (products), so all images on the site line up evenly. To re-frame a photo that is already uploaded, use the **Adjust** (crop) button.
  - Choose the primary image, remove images and reorder them (drag, or use the arrows).
- **Bulk / quantity pricing:**
  - Each product has a base price per piece (at its minimum order) plus any number of quantity rates, for example "from 50 pcs → ₹6,320 / pc".
  - The form shows a live preview of the price table customers will see.
  - On the website, the product page shows a bulk pricing table and a quantity calculator that picks the right rate. It also shows the delivery charge, the estimated total and the saving. Product cards show "From ₹X".
  - The WhatsApp enquiry includes the quantity, price per piece, delivery and estimated total.
- **Marketplace prices ("Also sold on"):**
  - On each product, add its listings on Amazon, Flipkart, Meesho, Myntra, Pepperfry, Urban Ladder, JioMart, IndiaMART, Etsy, your own store or any other platform. Each listing has a selling price, an optional MRP, the product link and a "price checked on" date.
  - The product page lists the platforms highest price first and highlights the "Highest price" one. It also shows the MRP discount.
  - Product cards show an "Also on Amazon, Flipkart" line.
  - Turn the whole feature on or off in Settings → Catalogue display.
  - Prices are entered by hand. Marketplaces don't allow other websites to read their prices automatically, and this site has no server.
- **Delivery & Courier (`/admin/delivery`):**
  - Standard delivery methods, each with a charge (per order or per piece), a delivery time, or "quoted on request".
  - A free-delivery order value, a delivery note, and an option to show or hide delivery on the website.
  - Each product can use the standard rates, its own courier charge (per order or per piece), free delivery, or "quoted on enquiry", plus a product-specific delivery note. The free-delivery limit applies only to the standard rates.
- **Categories:**
  - Add, edit and delete categories, with cover image upload.
  - The slug is generated from the name automatically.
  - Change display order and set categories active or inactive.
  - **A category that still contains products cannot be deleted.** You are asked to move its products to another category first.
- **Website Content:** hero section, featured products, about section and key figures, contact details, social media links and footer.
- **Settings:**
  - Company name, logo and favicon.
  - Search engine title and description (SEO).
  - Currency, whether prices are shown, and products per page.
  - **Export or import a backup** as a single JSON file that includes all images.
  - Reset to demo data, clear all data, and see how much browser storage is used.

## Storage

| Data | Where it is stored |
|---|---|
| Products, categories, image files | IndexedDB (database `wooden-catalogue`) |
| Website settings, view preferences | localStorage |

- **Missing or corrupted data:** damaged records are repaired or skipped. If the settings are corrupted, the defaults are used instead. If the database cannot be opened, a recovery screen is shown with "Try again" and "Reset local data" options.
- **Image cleanup:** images are deleted together with their products. Images you upload but then discard, without saving, are also removed.
- **Several tabs open:** they stay in sync. For example, an edit saved in the admin tab updates the website tab straight away.

## Project structure

```
src/
  components/      Header, Footer, ProductCard, CategoryCard, SearchBar, ImageGallery, ui/…
  pages/           Home, Products, Categories, ProductDetails, About, Contact
  admin/           AdminLayout, Dashboard, Products, AddProduct, Categories, WebsiteContent, Settings
  storage/         database, productStorage, categoryStorage, imageStorage, settingsStorage, backup, seedData
  context/         CatalogueContext (data and actions), Toast, Confirm
  hooks/           useImageUrl, useDraftImages, useDocumentMeta
  utils/           helpers, sampleArt (generated demo images)
```

## Notes
- All data belongs to one browser profile. Export a backup regularly, especially before clearing your browser data.
- The contact form has no server to send to. It opens WhatsApp with your message already written.
