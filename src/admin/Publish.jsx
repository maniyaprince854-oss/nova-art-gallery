import { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertTriangle, ExternalLink, KeyRound, Download, Eye, EyeOff } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import Button from '../components/ui/Button';
import { Card, Field, Input, Toggle } from '../components/ui/Form';
import { loadPublishConfig, savePublishConfig, liveSiteUrl, lastPublishedAt } from '../storage/livePublish';
import { cx } from '../utils/helpers';

const when = (iso) =>
  iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : null;

export default function Publish() {
  usePageTitle('Publish website');
  const { products, unpublished, liveState, publish, loadLiveVersion, publishStatus } = useCatalogue();
  const toast = useToast();
  const confirm = useConfirm();
  const [config, setConfig] = useState(loadPublishConfig);
  const [showToken, setShowToken] = useState(false);
  const [busy, setBusy] = useState('');
  const running = publishStatus.state === 'publishing' || publishStatus.state === 'waiting';
  const progress = running ? publishStatus.message : '';
  const result = publishStatus.state === 'done' ? publishStatus.result : null;

  const site = liveSiteUrl(config);
  const set = (k) => (e) => setConfig((c) => ({ ...c, [k]: e.target.value.trim() }));
  const newerOnline = liveState?.state === 'kept-local';

  const doPublish = async () => {
    if (!config.token) {
      toast.error('Paste your GitHub access token first.');
      return;
    }
    if (newerOnline) {
      const ok = await confirm({
        title: 'Replace the newer online version?',
        message: 'The live website was updated from another device after this browser last loaded it. Publishing now will replace those changes with what is in this browser.',
        confirmText: 'Publish anyway',
        danger: true,
      });
      if (!ok) return;
    }
    savePublishConfig(config);
    setBusy('publish');
    try {
      await publish();
      toast.success('Published! Visitors see it within a few seconds.');
    } catch (e) {
      toast.error(e.message || 'Publishing failed');
    } finally {
      setBusy('');
    }
  };

  const doLoadLive = async () => {
    const ok = await confirm({
      title: 'Load the live website version?',
      message: 'Everything in this browser (products, photos, settings) will be replaced with what is currently on the live website. Unpublished changes here will be lost.',
      confirmText: 'Load live version',
      danger: true,
    });
    if (!ok) return;
    setBusy('load');
    try {
      await loadLiveVersion();
      toast.success('Loaded the live website version');
    } catch (e) {
      toast.error(e.message || 'Could not load the live version');
    } finally {
      setBusy('');
    }
  };

  const published = result?.publishedAt || lastPublishedAt();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section
        className={cx(
          'rounded-2xl border p-5 shadow-soft sm:p-6',
          unpublished ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50',
        )}
      >
        <div className="flex flex-wrap items-start gap-4">
          {unpublished ? <AlertTriangle className="h-7 w-7 shrink-0 text-amber-600" /> : <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600" />}
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-semibold text-charcoal">
              {unpublished ? 'You have changes that are not live yet' : 'The website is up to date'}
            </h2>
            <p className="mt-1 text-sm text-charcoal-light">
              {unpublished
                ? config.token && config.autoPublish
                  ? 'Your latest edits are being put online automatically.'
                  : 'Products, photos and settings you edit here are saved in this browser. Press “Publish to website” to put them online for everyone.'
                : 'Everything in this admin panel is what visitors see.'}
              {published && <> Last published from this browser: <strong>{when(published)}</strong>.</>}
            </p>
            <a href={site} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-walnut-700 hover:underline">
              {site} <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button size="lg" icon={UploadCloud} loading={busy === 'publish' || running} disabled={!!busy || running} onClick={doPublish}>
            Publish to website
          </Button>
          {progress && <span className="text-sm font-medium text-charcoal-light">{progress}</span>}
        </div>
        {result && (
          <p className="mt-4 rounded-xl bg-white/70 px-4 py-3 text-sm text-charcoal-light">
            Published {result.products} products, {result.categories} categories and {result.photos} photos
            {result.uploaded ? ` (${result.uploaded} new photo${result.uploaded === 1 ? '' : 's'} uploaded)` : ''}. Visitors see
            it within a few seconds (reload the website).
          </p>
        )}
      </section>

      {newerOnline && (
        <Card title="A newer version is online" description="Someone published from another device or browser after this browser last loaded the website.">
          <p className="text-sm text-charcoal-light">
            This browser kept its own unpublished changes. Either publish them (replacing the online version) or load the online version here.
          </p>
          <Button variant="outline" className="mt-4" icon={Download} loading={busy === 'load'} disabled={!!busy} onClick={doLoadLive}>
            Load live version into this browser
          </Button>
        </Card>
      )}

      <Card title="GitHub connection" description="The website is hosted free on GitHub Pages. Publishing saves your catalogue there.">
        <div className="space-y-4">
          <Field
            label="GitHub access token"
            htmlFor="pub-token"
            hint="Saved only in this browser — it is never published. Needs “repo” access (or a fine-grained token with Contents: read & write on this repository)."
          >
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
              <Input
                id="pub-token"
                type={showToken ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                placeholder="ghp_… or github_pat_…"
                value={config.token}
                onChange={set('token')}
                className="px-10 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowToken((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-charcoal-muted hover:bg-cream-200"
                aria-label={showToken ? 'Hide token' : 'Show token'}
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          <Toggle
            id="pub-auto"
            checked={config.autoPublish}
            onChange={(v) => {
              setConfig((c) => ({ ...c, autoPublish: v }));
              savePublishConfig({ autoPublish: v });
            }}
            label="Publish automatically when I save"
            description="Every time you save a product, category, photo or setting, it goes live a couple of seconds later. No button to press."
          />
          <details className="rounded-xl border border-walnut-100 bg-cream-50 px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-charcoal-light">Repository details</summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Field label="Owner" htmlFor="pub-owner"><Input id="pub-owner" value={config.owner} onChange={set('owner')} /></Field>
              <Field label="Repository" htmlFor="pub-repo"><Input id="pub-repo" value={config.repo} onChange={set('repo')} /></Field>
              <Field label="Branch" htmlFor="pub-branch"><Input id="pub-branch" value={config.branch} onChange={set('branch')} /></Field>
            </div>
          </details>
          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => {
                savePublishConfig(config);
                toast.success('Saved in this browser');
              }}
            >
              Save connection
            </Button>
          </div>
        </div>
      </Card>

      <Card title="How it works">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-charcoal-light">
          <li>Edit products, photos, prices and settings in this admin panel as usual ({products.length} products now).</li>
          <li>Press <strong>Save</strong>. With automatic publishing on, that’s it — the header shows “Publishing…” then “Live on website”. (Otherwise press <strong>Publish to website</strong>.) Only new photos are uploaded, so it’s quick.</li>
          <li>Within a few seconds every visitor sees the update at <span className="break-all">{site}</span>.</li>
          <li>On another computer or phone, open <strong>/admin</strong> on the live site — it starts with the published catalogue. Paste the token there once to publish from that device too.</li>
        </ol>
      </Card>
    </div>
  );
}
