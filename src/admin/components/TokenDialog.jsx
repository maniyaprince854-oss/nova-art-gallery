import { useEffect, useState } from 'react';
import { KeyRound, ClipboardPaste, ExternalLink, Loader2, Eye, EyeOff } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import { Input } from '../../components/ui/Form';
import { useConfirm } from '../../context/ConfirmContext';
import { useCatalogue } from '../../context/CatalogueContext';
import { getProducts } from '../../storage/productStorage';
import { savePublishConfig, verifyToken, tokenProblem, loadPublishConfig } from '../../storage/livePublish';

const NEW_TOKEN_URL = 'https://github.com/settings/personal-access-tokens/new';

/**
 * Ask for the GitHub token once: it is checked with GitHub, then remembered in this browser.
 * onConnected runs after a working token was saved (e.g. to publish straight away).
 */
export default function TokenDialog({ open, onClose, onConnected, reason, actionLabel = 'Connect & publish' }) {
  const [token, setToken] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (open) {
      setToken('');
      setError('');
      setShow(false);
    }
  }, [open]);

  const paste = async () => {
    try {
      const text = (await navigator.clipboard.readText()).trim();
      setToken(text);
      setError(tokenProblem(text) || '');
    } catch {
      setError('Your browser blocked pasting from here — click in the box and press Ctrl+V (or long-press → Paste).');
    }
  };

  const submit = async (e) => {
    e?.preventDefault();
    const value = token.trim();
    const problem = tokenProblem(value);
    if (problem) {
      setError(problem);
      return;
    }
    setChecking(true);
    setError('');
    try {
      await verifyToken(value, loadPublishConfig());
      savePublishConfig({ token: value });
      if (onConnected) onConnected();
      else onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <Modal open={open} onClose={checking ? undefined : onClose} title="Connect to GitHub" size="sm">
      <form onSubmit={submit} className="space-y-4 p-6" autoComplete="off">
        {reason && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">{reason}</p>}
        <p className="text-sm text-charcoal-light">
          Paste your GitHub token once. It is checked, then <strong>remembered in this browser</strong> — you won’t be asked again here.
        </p>
        <div>
          <label htmlFor="gh-token" className="mb-1.5 block text-sm font-semibold text-charcoal-light">GitHub token</label>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
              <Input
                id="gh-token"
                name="gh-publish-token"
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="ghp_… or github_pat_…"
                value={token}
                error={error}
                onChange={(e) => {
                  setToken(e.target.value);
                  setError('');
                }}
                className="px-10 font-mono"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-charcoal-muted hover:bg-cream-200"
                aria-label={show ? 'Hide token' : 'Show token'}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Button variant="outline" icon={ClipboardPaste} onClick={paste} className="shrink-0">Paste</Button>
          </div>
          {error && <p className="mt-1.5 text-sm font-medium text-red-600" role="alert">{error}</p>}
        </div>
        <details className="rounded-xl border border-walnut-100 bg-cream-50 px-4 py-3 text-sm text-charcoal-light">
          <summary className="cursor-pointer font-semibold">I don’t have a token</summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5">
            <li>
              Open{' '}
              <a href={NEW_TOKEN_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-walnut-700 underline">
                GitHub → new token <ExternalLink className="h-3.5 w-3.5" />
              </a>{' '}
              (sign in if asked).
            </li>
            <li>Name: anything, e.g. “website”. Expiration: choose a long one.</li>
            <li>Repository access: <strong>Only select repositories</strong> → <strong>nova-art-gallery</strong>.</li>
            <li>Permissions → Repository → <strong>Contents: Read and write</strong>.</li>
            <li>Click <strong>Generate token</strong>, copy it, come back and press <strong>Paste</strong>.</li>
          </ol>
        </details>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" onClick={onClose} disabled={checking}>Cancel</Button>
          <Button type="submit" icon={checking ? Loader2 : undefined} loading={checking}>{checking ? 'Checking…' : actionLabel}</Button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Publish, asking for the token first only when there is no working one.
 * Returns [startPublish, dialogElement]. startPublish resolves with the publish result (or null if cancelled).
 */
export function usePublishWithToken(publish) {
  const [ask, setAsk] = useState(null); // { reason, resolve }
  const confirm = useConfirm();
  const { showProducts } = useCatalogue();

  // Publish; if the website has a version this browser has never loaded, ask before replacing it.
  const publishSafely = async () => {
    try {
      return await publish();
    } catch (e) {
      if (e.code !== 'NEWER') throw e;
      const ok = await confirm({
        title: 'A newer version is on the website',
        message: `${e.message} Publishing from here would REPLACE it with the copy in this browser. Usually you should cancel, then press "Load live version" on the Publish page to get the latest first.`,
        confirmText: 'Replace it anyway',
        danger: true,
      });
      if (!ok) return null;
      return publish({ force: true });
    }
  };

  // Draft products are never shown to customers — make sure that is what the user wants.
  const checkHidden = async () => {
    const hidden = (await getProducts()).filter((p) => p.status !== 'published');
    if (!hidden.length) return;
    const names = hidden.slice(0, 8).map((p) => `• ${p.name}`).join('\n') + (hidden.length > 8 ? `\n…and ${hidden.length - 8} more` : '');
    const show = await confirm({
      title: `${hidden.length} product${hidden.length > 1 ? 's are' : ' is'} hidden from customers`,
      message: `These are saved as Draft, so the website will NOT show them:\n${names}\n\nShow them on the website too?`,
      confirmText: 'Yes, show them',
      cancelText: 'No, keep hidden',
    });
    if (show) await showProducts(hidden.map((p) => p.id));
  };

  const startPublish = async () => {
    await checkHidden();
    const needToken = (reason) =>
      new Promise((resolve) => setAsk({ reason, resolve }));
    const problem = tokenProblem(loadPublishConfig().token);
    if (problem) {
      const saved = loadPublishConfig().token;
      const connected = await needToken(saved ? `The saved token doesn’t work: ${problem}` : null);
      if (!connected) return null;
    }
    try {
      return await publishSafely();
    } catch (e) {
      if (e.code !== 'TOKEN') throw e;
      const connected = await needToken(e.message);
      if (!connected) return null;
      return publishSafely();
    }
  };

  const dialog = (
    <TokenDialog
      open={!!ask}
      reason={ask?.reason}
      onClose={() => {
        ask?.resolve(false);
        setAsk(null);
      }}
      onConnected={() => {
        ask?.resolve(true);
        setAsk(null);
      }}
    />
  );
  return [startPublish, dialog];
}
