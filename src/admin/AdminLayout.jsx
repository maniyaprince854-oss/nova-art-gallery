import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Package, FolderTree, FileText, Settings, Truck, UploadCloud, ExternalLink, Menu, X, ArrowLeft, Plus, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useCatalogue } from '../context/CatalogueContext';
import { LogoMark } from '../components/Logo';
import { cx } from '../utils/helpers';
import { useToast } from '../context/ToastContext';
import { usePublishWithToken } from './components/TokenDialog';

/** Header status + the one Publish button. Asks for the GitHub token only if there is no working one. */
function PublishChip() {
  const { unpublished, publishStatus, publish } = useCatalogue();
  const toast = useToast();
  const [startPublish, tokenDialog] = usePublishWithToken(publish);
  const chip = 'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold';
  const { state, message, error } = publishStatus;

  const go = async () => {
    try {
      const r = await startPublish();
      if (r) toast.success('Published! Visitors see it within a few seconds.');
    } catch (e) {
      toast.error(e.message || 'Publishing failed');
    }
  };

  let body = null;
  if (state === 'publishing' || state === 'waiting') {
    body = (
      <span className={cx(chip, 'bg-sky-50 text-sky-800')} role="status">
        <Loader2 className="h-4 w-4 animate-spin" /> <span className="hidden sm:inline">{message || 'Publishing…'}</span>
      </span>
    );
  } else if (state === 'error') {
    body = (
      <button type="button" title={error} onClick={go} className={cx(chip, 'bg-red-50 text-red-700 hover:bg-red-100')}>
        <AlertTriangle className="h-4 w-4" /> <span className="hidden sm:inline">Publish failed — retry</span><span className="sm:hidden">Retry</span>
      </button>
    );
  } else if (unpublished || state === 'needs-token') {
    body = (
      <button type="button" onClick={go} className={cx(chip, 'bg-amber-100 text-amber-900 hover:bg-amber-200')}>
        <UploadCloud className="h-4 w-4" /> Publish
      </button>
    );
  } else {
    body = (
      <span className={cx(chip, 'bg-emerald-50 text-emerald-800')} role="status">
        <CheckCircle2 className="h-4 w-4" /> <span className="hidden sm:inline">{state === 'done' ? 'Published' : 'Website up to date'}</span><span className="sm:hidden">Live</span>
      </span>
    );
  }
  return (
    <>
      {body}
      {tokenDialog}
    </>
  );
}

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/delivery', label: 'Delivery & Courier', icon: Truck },
  { to: '/admin/content', label: 'Website Content', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
  { to: '/admin/publish', label: 'Publish Website', icon: UploadCloud },
];

function Sidebar({ onNavigate }) {
  const { settings, products, unpublished } = useCatalogue();
  return (
    <div className="flex h-full flex-col bg-walnut-900 text-cream-100">
      <Link to="/admin" onClick={onNavigate} className="flex items-center gap-3 px-6 py-6">
        <LogoMark className="h-11 w-11 shrink-0 text-walnut-700" />
        <span className="min-w-0">
          <span className="block truncate font-display text-lg font-bold leading-tight text-cream-50">{settings.companyName}</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-beige/70">Admin panel</span>
        </span>
      </Link>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition',
                isActive ? 'bg-beige text-walnut-900 shadow-soft' : 'text-cream-100/70 hover:bg-cream-50/5 hover:text-cream-50',
              )
            }
          >
            <Icon className="h-[18px] w-[18px]" />
            <span className="flex-1">{label}</span>
            {label === 'Products' && <span className="rounded-full bg-cream-50/10 px-2 py-0.5 text-[11px]">{products.length}</span>}
            {to === '/admin/publish' && unpublished && <span className="h-2.5 w-2.5 rounded-full bg-amber-400" title="Unpublished changes" />}
          </NavLink>
        ))}
        <a
          href={import.meta.env.BASE_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-cream-100/70 transition hover:bg-cream-50/5 hover:text-cream-50"
        >
          <ExternalLink className="h-[18px] w-[18px]" /> View Website
        </a>
      </nav>
      <div className="p-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center justify-center gap-2 rounded-xl border border-cream-100/15 px-4 py-3 text-sm font-semibold text-cream-100/80 transition hover:border-beige hover:text-beige"
        >
          <ArrowLeft className="h-4 w-4" /> Back to website
        </Link>
        <p className="mt-4 text-center text-[11px] text-cream-100/40">{unpublished ? 'Unpublished changes in this browser' : 'Website is up to date'}</p>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const current = [...NAV].reverse().find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)));

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[#f6f3ee]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-walnut-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-fade-in shadow-lift">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-6 z-10 rounded-full p-2 text-cream-100 hover:bg-cream-50/10" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-walnut-100 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-charcoal-light hover:bg-cream-200 lg:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="font-display text-xl font-semibold text-charcoal">{current?.label || 'Admin'}</h1>
          <div className="ml-auto flex items-center gap-2">
            <PublishChip />
            <Link to="/admin/products/new" className="hidden items-center gap-1.5 rounded-full bg-walnut-700 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-walnut-800 sm:inline-flex">
              <Plus className="h-4 w-4" /> Add product
            </Link>
            <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-walnut-200 px-4 py-2 text-sm font-semibold text-walnut-800 hover:bg-walnut-50">
              <ExternalLink className="h-4 w-4" /> <span className="hidden sm:inline">View site</span>
            </a>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
