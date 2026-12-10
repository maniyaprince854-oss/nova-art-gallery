import { useState } from 'react';
import { Home, Info, Phone, Share2, PanelBottom, Plus, Trash2, Star, ExternalLink } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import SettingsSection, { useImageSetting } from './components/SettingsSection';
import SingleImageUpload from './components/SingleImageUpload';
import StoredImage from '../components/StoredImage';
import { Card, Field, Input, Textarea } from '../components/ui/Form';
import { cx } from '../utils/helpers';
import { IMAGE_PRESETS } from '../utils/imageProcessing';

const TABS = [
  { id: 'home', label: 'Homepage', icon: Home },
  { id: 'about', label: 'About Us', icon: Info },
  { id: 'contact', label: 'Contact', icon: Phone },
  { id: 'social', label: 'Social Media', icon: Share2 },
  { id: 'footer', label: 'Footer', icon: PanelBottom },
];

const isUrl = (v) => !v || /^https?:\/\/\S+\.\S+/.test(v);

function FeaturedPicker() {
  const { products, toggleFeatured, categoryById } = useCatalogue();
  const toast = useToast();
  const [filter, setFilter] = useState('');
  const list = products.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(filter.toLowerCase()));
  const count = products.filter((p) => p.featured).length;

  return (
    <Card title="Featured products" description={`${count} featured — only published products in active categories are shown on the homepage (up to 8).`}>
      <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter products…" className="mb-3" />
      <ul className="max-h-[420px] divide-y divide-walnut-100 overflow-y-auto rounded-xl border border-walnut-100">
        {list.map((p) => (
          <li key={p.id} className="flex items-center gap-3 px-3 py-2.5">
            <StoredImage size="thumb" id={p.primaryImageId} alt="" className="h-10 w-10 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{p.name}</p>
              <p className="truncate text-xs text-charcoal-muted">{p.sku} · {categoryById[p.categoryId]?.name}{p.status !== 'published' && ' · Draft'}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                try { await toggleFeatured(p); } catch (e) { toast.error(e.message); }
              }}
              className={cx('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition', p.featured ? 'bg-amber-50 text-amber-700 ring-amber-200' : 'text-charcoal-muted ring-walnut-200 hover:bg-cream-100')}
            >
              <Star className={cx('h-3.5 w-3.5', p.featured && 'fill-current')} /> {p.featured ? 'Featured' : 'Feature'}
            </button>
          </li>
        ))}
        {!list.length && <li className="p-4 text-center text-sm text-charcoal-muted">No products match.</li>}
      </ul>
    </Card>
  );
}

export default function WebsiteContent() {
  usePageTitle('Website Content');
  const { settings } = useCatalogue();
  const imageSetter = useImageSetting();
  const [tab, setTab] = useState('home');

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl font-semibold">Website content</h2>
          <p className="text-sm text-charcoal-muted">Changes are applied to the public website as soon as you save.</p>
        </div>
        <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-walnut-700 hover:underline">Open website <ExternalLink className="h-4 w-4" /></a>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="inline-flex gap-1 rounded-2xl border border-walnut-100 bg-white p-1 shadow-soft">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)} className={cx('inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition', tab === id ? 'bg-walnut-700 text-cream-50' : 'text-charcoal-light hover:bg-cream-100')}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'home' && (
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="space-y-6">
            <SettingsSection title="Homepage welcome text" keys={['heroHeading', 'heroSubtitle']} validate={(d) => (d.heroHeading.trim() ? {} : { heroHeading: 'Heading is required' })}>
              {(d, set, errors) => (
                <>
                  <Field label="Heading" required error={errors.heroHeading}><Input value={d.heroHeading} onChange={(e) => set('heroHeading', e.target.value)} error={errors.heroHeading} /></Field>
                  <Field label="Intro text"><Textarea rows={4} value={d.heroSubtitle} onChange={(e) => set('heroSubtitle', e.target.value)} /></Field>
                </>
              )}
            </SettingsSection>
          </div>
          <FeaturedPicker />
        </div>
      )}

      {tab === 'about' && (
        <div className="grid gap-6 xl:grid-cols-2">
          <SettingsSection title="About the company" keys={['aboutHeading', 'aboutDescription', 'manufacturingInfo', 'craftsmanshipInfo', 'qualityInfo']}>
            {(d, set) => (
              <>
                <Field label="Heading"><Input value={d.aboutHeading} onChange={(e) => set('aboutHeading', e.target.value)} /></Field>
                <Field label="Company description"><Textarea rows={5} value={d.aboutDescription} onChange={(e) => set('aboutDescription', e.target.value)} /></Field>
                <Field label="Manufacturing information"><Textarea rows={4} value={d.manufacturingInfo} onChange={(e) => set('manufacturingInfo', e.target.value)} /></Field>
                <Field label="Craftsmanship"><Textarea rows={3} value={d.craftsmanshipInfo} onChange={(e) => set('craftsmanshipInfo', e.target.value)} /></Field>
                <Field label="Quality"><Textarea rows={3} value={d.qualityInfo} onChange={(e) => set('qualityInfo', e.target.value)} /></Field>
              </>
            )}
          </SettingsSection>
          <div className="space-y-6">
            <Card title="About image" description="Shown on the homepage and About page. Saves instantly.">
              <SingleImageUpload value={settings.aboutImageId} onChange={imageSetter('aboutImageId', 'About image')} preset={IMAGE_PRESETS.about} />
            </Card>
            <SettingsSection title="Key figures" description="Up to 4 statistics shown alongside the about section." keys={['stats']}>
              {(d, set) => (
                <>
                  {(d.stats || []).map((s, i) => (
                    <div key={i} className="flex gap-2">
                      <Input aria-label="Value" value={s.value} onChange={(e) => set('stats', d.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} className="w-28" placeholder="20+" />
                      <Input aria-label="Label" value={s.label} onChange={(e) => set('stats', d.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} placeholder="Years of craft" />
                      <button type="button" className="icon-btn h-[42px] w-[42px] shrink-0" onClick={() => set('stats', d.stats.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ))}
                  {(d.stats || []).length < 4 && (
                    <button type="button" onClick={() => set('stats', [...(d.stats || []), { value: '', label: '' }])} className="inline-flex items-center gap-1.5 text-sm font-semibold text-walnut-700 hover:underline">
                      <Plus className="h-4 w-4" /> Add figure
                    </button>
                  )}
                </>
              )}
            </SettingsSection>
          </div>
        </div>
      )}

      {tab === 'contact' && (
        <SettingsSection
          title="Contact details"
          description="Used in the header, footer, contact page and every WhatsApp enquiry button."
          keys={['phone', 'whatsapp', 'email', 'address', 'businessHours']}
          validate={(d) => {
            const e = {};
            if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e.email = 'Enter a valid email address';
            const digits = (d.whatsapp || '').replace(/\D/g, '');
            if (d.whatsapp && (digits.length < 8 || digits.length > 15)) e.whatsapp = 'Enter the full number with country code, e.g. 919876543210';
            return e;
          }}
        >
          {(d, set, errors) => (
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Phone number"><Input value={d.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 98765 43210" /></Field>
              <Field label="WhatsApp number" error={errors.whatsapp} hint="Include country code, digits only — e.g. 919876543210">
                <Input value={d.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} error={errors.whatsapp} inputMode="tel" />
              </Field>
              <Field label="Email" error={errors.email}><Input type="email" value={d.email} onChange={(e) => set('email', e.target.value)} error={errors.email} /></Field>
              <Field label="Business hours"><Input value={d.businessHours} onChange={(e) => set('businessHours', e.target.value)} /></Field>
              <Field label="Business address" className="md:col-span-2"><Textarea rows={2} value={d.address} onChange={(e) => set('address', e.target.value)} /></Field>
            </div>
          )}
        </SettingsSection>
      )}

      {tab === 'social' && (
        <SettingsSection
          title="Social media"
          description="Leave a field empty to hide that icon."
          keys={['instagram', 'facebook', 'youtube']}
          validate={(d) => Object.fromEntries(['instagram', 'facebook', 'youtube'].filter((k) => !isUrl(d[k])).map((k) => [k, 'Enter a full URL starting with https://']))}
        >
          {(d, set, errors) => (
            <div className="grid gap-5 md:grid-cols-3">
              {[['instagram', 'Instagram URL'], ['facebook', 'Facebook URL'], ['youtube', 'YouTube URL']].map(([k, label]) => (
                <Field key={k} label={label} error={errors[k]}>
                  <Input type="url" value={d[k]} onChange={(e) => set(k, e.target.value)} error={errors[k]} placeholder="https://" />
                </Field>
              ))}
            </div>
          )}
        </SettingsSection>
      )}

      {tab === 'footer' && (
        <SettingsSection title="Footer" keys={['footerDescription', 'copyright']}>
          {(d, set) => (
            <>
              <Field label="Footer description"><Textarea rows={3} value={d.footerDescription} onChange={(e) => set('footerDescription', e.target.value)} /></Field>
              <Field label="Copyright text" hint="Use {year} to insert the current year automatically"><Input value={d.copyright} onChange={(e) => set('copyright', e.target.value)} /></Field>
            </>
          )}
        </SettingsSection>
      )}
    </div>
  );
}
