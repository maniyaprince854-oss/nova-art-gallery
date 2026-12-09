import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, ChevronRight, Copy, Eye, Mail, MessageCircle, Phone, PackageX, Ruler, Weight, Brush, Trees, Palette, Boxes, Wrench } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import { useToast } from '../context/ToastContext';
import ImageGallery from '../components/ImageGallery';
import ProductCard from '../components/ProductCard';
import Button from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import PricingPanel from '../components/PricingPanel';
import MarketplacePrices from '../components/MarketplacePrices';
import { formatPrice, telLink, whatsappLink } from '../utils/helpers';
import { orderEnquiryMessage, quoteFor } from '../utils/pricing';

export default function ProductDetails() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const isPreview = params.get('preview') === '1';
  const { products, publicProducts, categoryById, settings } = useCatalogue();
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [qtyState, setQty] = useState(null);
  const [optionId, setOptionId] = useState(null);
  useEffect(() => { setQty(null); setOptionId(null); }, [id]);

  const pool = isPreview ? products : publicProducts;
  const product = pool.find((p) => p.id === id);
  usePageTitle(product?.name || 'Product not found');

  if (!product) {
    return (
      <div className="container-x py-24">
        <EmptyState
          icon={PackageX}
          title="Product not found"
          message="This product may have been removed or is not currently available."
          action={<Button to="/products">Browse all products</Button>}
        />
      </div>
    );
  }

  const category = categoryById[product.categoryId];
  const qty = qtyState === null ? product.moq : qtyState;
  const quote = quoteFor(product, settings, Math.max(product.moq, Number(qty) || product.moq), optionId);
  const message = orderEnquiryMessage(product, quote, (v) => formatPrice(v, settings.currency));
  const enquiry = whatsappLink(settings.whatsapp, message);

  const specs = [
    { icon: Trees, label: 'Wood type', value: product.woodType },
    { icon: Ruler, label: 'Length', value: product.dimensions.length },
    { icon: Ruler, label: 'Width', value: product.dimensions.width },
    { icon: Ruler, label: 'Height', value: product.dimensions.height },
    { icon: Weight, label: 'Weight', value: product.weight },
    { icon: Brush, label: 'Finish / polish', value: product.finish },
    { icon: Palette, label: 'Available colours', value: product.colours.join(', ') },
    { icon: Wrench, label: 'Customisation', value: product.customisable ? 'Available' : 'Not available' },
    { icon: Boxes, label: 'Minimum order quantity', value: `${product.moq} ${product.moq === 1 ? 'unit' : 'units'}` },
  ].filter((s) => s.value);

  const related = [
    ...publicProducts.filter((p) => p.id !== product.id && p.categoryId === product.categoryId),
    ...publicProducts.filter((p) => p.id !== product.id && p.categoryId !== product.categoryId && p.featured),
  ].slice(0, 4);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.replace(/\?preview=1$/, ''));
      setCopied(true);
      toast.success('Product link copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy the link');
    }
  };

  return (
    <>
      {isPreview && (
        <div className="bg-amber-100 text-amber-900">
          <div className="container-x flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
            <span className="flex items-center gap-2 font-semibold"><Eye className="h-4 w-4" /> Admin preview {product.status !== 'published' && '— this product is a draft and hidden from customers'}</span>
            <Link to={`/admin/products/${product.id}/edit`} className="font-semibold underline">Edit product</Link>
          </div>
        </div>
      )}
      <div className="container-x py-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-charcoal-muted">
          <Link to="/" className="hover:text-walnut-700">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/products" className="hover:text-walnut-700">Products</Link>
          {category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link to={`/category/${category.slug}`} className="hover:text-walnut-700">{category.name}</Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-walnut-600">{product.name}</span>
        </nav>
      </div>

      <section className="container-x grid gap-10 pb-16 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <ImageGallery images={product.images} primaryImageId={product.primaryImageId} alt={product.name} />
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <Link to={`/category/${category.slug}`} className="rounded-full bg-cream-200 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-walnut-700 hover:bg-cream-300">
                  {category.name}
                </Link>
              )}
              {product.customisable && <span className="rounded-full border border-walnut-200 px-3 py-1 text-xs font-semibold text-walnut-700">Customisable</span>}
            </div>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-charcoal sm:text-5xl">{product.name}</h1>
            <p className="mt-3 text-sm text-charcoal-muted">
              Product code: <span className="font-mono font-semibold tracking-wider text-charcoal">{product.sku}</span>
            </p>

            <PricingPanel product={product} settings={settings} qty={qty} setQty={setQty} optionId={optionId} setOptionId={setOptionId} quote={quote}>
              <MarketplacePrices product={product} settings={settings} className="" />
            </PricingPanel>

            {product.shortDescription && <p className="mt-6 text-base leading-relaxed text-charcoal-light">{product.shortDescription}</p>}

            {product.colours.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-muted">Available colours</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.colours.map((c) => <span key={c} className="rounded-full border border-walnut-200 bg-white px-3.5 py-1.5 text-sm text-charcoal-light">{c}</span>)}
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3">
              <Button variant="whatsapp" size="lg" icon={MessageCircle} href={enquiry} target="_blank" rel="noreferrer" className="w-full">
                Enquire on WhatsApp
              </Button>
              <div className="grid grid-cols-3 gap-3">
                {settings.phone && <Button variant="outline" icon={Phone} href={telLink(settings.phone)}>Call</Button>}
                {settings.email && (
                  <Button variant="outline" icon={Mail} href={`mailto:${settings.email}?subject=${encodeURIComponent(`Enquiry: ${product.name} (${product.sku})`)}&body=${encodeURIComponent(message)}`}>
                    Email
                  </Button>
                )}
                <Button variant="outline" icon={copied ? Check : Copy} onClick={copyLink}>{copied ? 'Copied' : 'Share'}</Button>
              </div>
            </div>

          </div>
        </div>
      </section>

      <section className="border-t border-walnut-100 bg-cream-50">
        <div className="container-x grid gap-12 py-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Description</p>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-charcoal-light">
              {(product.description || product.shortDescription || 'No description available.').split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          </div>
          <div className="lg:col-span-5">
            <p className="eyebrow">Specifications</p>
            <dl className="mt-5 divide-y divide-walnut-100 overflow-hidden rounded-2xl border border-walnut-100 bg-white">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-4 px-5 py-3.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-walnut-500" />
                  <dt className="w-40 shrink-0 text-sm text-charcoal-muted">{label}</dt>
                  <dd className="text-sm font-semibold text-charcoal">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section !pt-16">
          <div className="container-x">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">You may also like</p>
                <h2 className="mt-3 font-display text-4xl font-semibold">Related products</h2>
              </div>
              {category && <Button variant="outline" to={`/category/${category.slug}`} className="hidden sm:inline-flex">More in {category.name}</Button>}
            </div>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
