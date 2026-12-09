import { useEffect, useRef, useState } from 'react';
import { Download, Upload, RotateCcw, Trash2, HardDrive } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import SettingsSection, { useImageSetting } from './components/SettingsSection';
import SingleImageUpload from './components/SingleImageUpload';
import Button from '../components/ui/Button';
import { Card, Field, Input, Select, Textarea, Toggle } from '../components/ui/Form';
import { formatBytes } from '../utils/helpers';

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'AUD', 'CAD'];

function StorageUsage() {
  const { products } = useCatalogue();
  const [est, setEst] = useState(null);
  useEffect(() => {
    navigator.storage?.estimate?.().then(setEst).catch(() => setEst(null));
  }, [products]);
  if (!est) return null;
  const pct = est.quota ? Math.min(100, (est.usage / est.quota) * 100) : 0;
  return (
    <div className="rounded-xl border border-walnut-100 bg-cream-50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold"><HardDrive className="h-4 w-4 text-walnut-600" /> Browser storage used</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream-200"><div className="h-full bg-walnut-600" style={{ width: `${Math.max(pct, 1)}%` }} /></div>
      <p className="mt-1.5 text-xs text-charcoal-muted">{formatBytes(est.usage)} of {formatBytes(est.quota)} available</p>
    </div>
  );
}

function DataManagement() {
  const { exportBackup, importBackup, resetDemoData, clearAllData } = useCatalogue();
  const toast = useToast();
  const confirm = useConfirm();
  const fileRef = useRef(null);
  const [busy, setBusy] = useState('');

  const wrap = (key, fn) => async (...args) => {
    setBusy(key);
    try { await fn(...args); } catch (e) { toast.error(e.message || 'Operation failed'); } finally { setBusy(''); }
  };

  const doExport = wrap('export', async () => {
    const r = await exportBackup();
    toast.success(`Backup downloaded — ${r.products} products, ${r.categories} categories, ${r.images} images.`);
  });

  const doImport = wrap('import', async (file) => {
    if (!file) return;
    const ok = await confirm({
      title: 'Restore from backup?',
      message: `This will REPLACE all current products, categories, images and settings with the contents of “${file.name}”. Consider exporting a backup first.`,
      confirmText: 'Replace & restore',
      danger: true,
    });
    if (!ok) return;
    const r = await importBackup(file);
    toast.success(`Restored ${r.products} products, ${r.categories} categories and ${r.images} images.`);
  });

  const doReset = wrap('reset', async () => {
    const ok = await confirm({ title: 'Reset demo data?', message: 'All current products, categories, images and settings will be replaced with the original sample catalogue.', confirmText: 'Reset to demo data', danger: true });
    if (!ok) return;
    await resetDemoData();
    toast.success('Demo data restored');
  });

  const doClear = wrap('clear', async () => {
    const ok = await confirm({ title: 'Delete everything?', message: 'This permanently deletes all products, categories, images and settings, leaving an empty catalogue. This cannot be undone.', confirmText: 'Delete all data', danger: true });
    if (!ok) return;
    await clearAllData();
    toast.success('All data cleared — you are starting with an empty catalogue');
  });

  return (
    <Card title="Backup & data" description="Your working copy lives in this browser. Use “Publish Website” to put it online; export a backup file now and then for safe keeping.">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-walnut-100 p-4">
          <p className="font-semibold">Export catalogue</p>
          <p className="mt-1 text-xs text-charcoal-muted">Downloads a .json file with all products, categories, settings and images.</p>
          <Button className="mt-3 w-full" icon={Download} onClick={doExport} loading={busy === 'export'}>Export backup</Button>
        </div>
        <div className="rounded-xl border border-walnut-100 p-4">
          <p className="font-semibold">Import catalogue</p>
          <p className="mt-1 text-xs text-charcoal-muted">Restore from a previously exported backup file.</p>
          <Button className="mt-3 w-full" variant="outline" icon={Upload} onClick={() => fileRef.current?.click()} loading={busy === 'import'}>Import backup</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { doImport(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <div className="rounded-xl border border-walnut-100 p-4">
          <p className="font-semibold">Reset demo data</p>
          <p className="mt-1 text-xs text-charcoal-muted">Restore the 5 sample categories and 12 sample products.</p>
          <Button className="mt-3 w-full" variant="outline" icon={RotateCcw} onClick={doReset} loading={busy === 'reset'}>Reset demo data</Button>
        </div>
        <div className="rounded-xl border border-red-100 bg-red-50/40 p-4">
          <p className="font-semibold text-red-700">Clear all data</p>
          <p className="mt-1 text-xs text-charcoal-muted">Start fresh with an empty catalogue.</p>
          <Button className="mt-3 w-full" variant="danger" icon={Trash2} onClick={doClear} loading={busy === 'clear'}>Delete everything</Button>
        </div>
      </div>
      <div className="mt-4"><StorageUsage /></div>
    </Card>
  );
}

export default function Settings() {
  usePageTitle('Settings');
  const { settings } = useCatalogue();
  const imageSetter = useImageSetting();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold">Settings</h2>
        <p className="text-sm text-charcoal-muted">Branding, SEO, catalogue display and data management.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <SettingsSection title="Branding" keys={['companyName', 'tagline']} validate={(d) => (d.companyName.trim() ? {} : { companyName: 'Company name is required' })}>
            {(d, set, errors) => (
              <>
                <Field label="Company name" required error={errors.companyName}><Input value={d.companyName} onChange={(e) => set('companyName', e.target.value)} error={errors.companyName} /></Field>
                <Field label="Tagline" hint="Shown under the logo"><Input value={d.tagline} onChange={(e) => set('tagline', e.target.value)} /></Field>
              </>
            )}
          </SettingsSection>
          <Card title="Logo & favicon" description="Uploads save instantly. Without a logo, the default wood mark is used.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Logo" hint="PNG/SVG with transparent background works best">
                <SingleImageUpload value={settings.logoImageId} onChange={imageSetter('logoImageId', 'Logo')} aspect="aspect-[3/2]" fit="contain" compress={{ maxSize: 600, quality: 0.9 }} />
              </Field>
              <Field label="Favicon" hint="Square image, at least 64×64">
                <SingleImageUpload value={settings.faviconImageId} onChange={imageSetter('faviconImageId', 'Favicon')} aspect="aspect-square max-w-[160px]" fit="contain" compress={{ maxSize: 128, quality: 0.9 }} />
              </Field>
            </div>
          </Card>
          <SettingsSection title="SEO" keys={['seoTitle', 'metaDescription']}>
            {(d, set) => (
              <>
                <Field label="Website title" hint={`${d.seoTitle.length}/60 recommended`}><Input value={d.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} /></Field>
                <Field label="Meta description" hint={`${d.metaDescription.length}/160 recommended`}><Textarea rows={3} value={d.metaDescription} onChange={(e) => set('metaDescription', e.target.value)} /></Field>
              </>
            )}
          </SettingsSection>
        </div>

        <div className="space-y-6">
          <SettingsSection
            title="Catalogue display"
            keys={['showPrices', 'showMarketplacePrices', 'currency', 'productsPerPage']}
            validate={(d) => (Number(d.productsPerPage) >= 3 && Number(d.productsPerPage) <= 48 ? {} : { productsPerPage: 'Choose between 3 and 48' })}
          >
            {(d, set, errors) => (
              <>
                <Toggle id="s-prices" label="Show prices on website" description="When off, all products show “Price on request”" checked={d.showPrices} onChange={(v) => set('showPrices', v)} />
                <Toggle id="s-mkt" label="Show Amazon / Flipkart / marketplace prices" description="Show the “Also sold on” price comparison on product pages" checked={d.showMarketplacePrices} onChange={(v) => set('showMarketplacePrices', v)} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Currency">
                    <Select value={d.currency} onChange={(e) => set('currency', e.target.value)}>
                      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                    </Select>
                  </Field>
                  <Field label="Products per page" error={errors.productsPerPage} hint="Number loaded before “Load more”">
                    <Input type="number" min="3" max="48" value={d.productsPerPage} onChange={(e) => set('productsPerPage', Number(e.target.value))} error={errors.productsPerPage} />
                  </Field>
                </div>
              </>
            )}
          </SettingsSection>
          <DataManagement />
        </div>
      </div>
    </div>
  );
}
