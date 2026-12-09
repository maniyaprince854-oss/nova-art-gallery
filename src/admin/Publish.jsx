import { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertTriangle, ExternalLink, KeyRound, Download, Link2 } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { usePageTitle } from '../hooks/useDocumentMeta';
import Button from '../components/ui/Button';
import { Card, Field, Input } from '../components/ui/Form';
import { loadPublishConfig, savePublishConfig, liveSiteUrl, lastPublishedAt, tokenProblem, maskToken } from '../storage/livePublish';
import TokenDialog, { usePublishWithToken } from './components/TokenDialog';
import { cx } from '../utils/helpers';

const when = (iso) =>
  iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : null;

export default function Publish() {
  usePageTitle('Publish website');
  const { products, unpublished, liveState, publish, loadLiveVersion, publishStatus } = useCatalogue();
  const toast = useToast();
  const confirm = useConfirm();
  const [config, setConfig] = useState(loadPublishConfig);
  const [changing, setChanging] = useState(false);
  const [startPublish, tokenDialog] = usePublishWithToken(publish);
  const tokenIssue = tokenProblem(config.token);
  const refreshConfig = () => setConfig(loadPublishConfig());
  const [busy, setBusy] = useState('');
  const running = publishStatus.state === 'publishing' || publishStatus.state === 'waiting';
  const progress = running ? publishStatus.message : '';
  const result = publishStatus.state === 'done' ? publishStatus.result : null;

  const site = liveSiteUrl(config);
  const set = (k) => (e) => setConfig((c) => ({ ...c, [k]: e.target.value.trim() }));
  const newerOnline = liveState?.state === 'kept-local';

  const doPublish = async () => {
    if (newerOnline) {
      const ok = await confirm({
        title: 'Replace the newer online version?',
        message: 'The live website was updated from another device after this browser last loaded it. Publishing now will replace those changes with what is in this browser.',
        confirmText: 'Publish anyway',
        danger: true,
      });
      if (!ok) return;
    }
    setBusy('publish');
    try {
      const r = await startPublish();
      refreshConfig();
      if (r) toast.success('Published! Visitors see it within a few seconds.');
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
      {tokenDialog}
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
                ? 'Your edits are saved here but visitors don’t see them yet. Press “Publish to website” when you are ready.'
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
          {tokenIssue ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="flex min-w-0 items-start gap-2 text-sm text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Not connected.</strong>{' '}
                  {config.token ? `The saved token doesn’t work — ${tokenIssue}` : 'Connect once and this browser remembers it.'}
                </span>
              </p>
              <Button icon={Link2} onClick={() => setChanging(true)}>Connect GitHub</Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
              <p className="flex min-w-0 items-center gap-2 text-sm text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span><strong>Connected</strong> — remembered in this browser <span className="ml-1 font-mono text-xs text-emerald-800/80">{maskToken(config.token)}</span></span>
              </p>
              <Button variant="outline" size="sm" icon={KeyRound} onClick={() => setChanging(true)}>Change token</Button>
            </div>
          )}
          <TokenDialog
            open={changing}
            actionLabel="Save token"
            onClose={() => setChanging(false)}
            onConnected={() => {
              setChanging(false);
              refreshConfig();
              toast.success('GitHub connected — you won’t be asked again in this browser.');
            }}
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
                savePublishConfig({ owner: config.owner, repo: config.repo, branch: config.branch });
                toast.success('Saved in this browser');
              }}
            >
              Save repository details
            </Button>
          </div>
        </div>
      </Card>

      <Card title="How it works">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-charcoal-light">
          <li>Edit products, photos, prices and settings in this admin panel as usual ({products.length} products now).</li>
          <li>When you are ready, press the <strong>Publish</strong> button at the top of the admin panel (or <strong>Publish to website</strong> here). Only new photos are uploaded, so it’s quick.</li>
          <li>Within a few seconds every visitor sees the update at <span className="break-all">{site}</span>.</li>
          <li>On another computer or phone, open <strong>/admin</strong> on the live site — it starts with the published catalogue. Press Publish there and paste the token once — that device remembers it too.</li>
        </ol>
      </Card>
    </div>
  );
}
