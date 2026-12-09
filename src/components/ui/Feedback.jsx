import { Loader2, PackageOpen, AlertTriangle } from 'lucide-react';
import { cx } from '../../utils/helpers';

export function Spinner({ className, label }) {
  return (
    <div className={cx('flex flex-col items-center justify-center gap-3 py-16 text-walnut-600', className)}>
      <Loader2 className="h-8 w-8 animate-spin" />
      {label && <p className="text-sm text-charcoal-muted">{label}</p>}
    </div>
  );
}

export function EmptyState({ icon: Icon = PackageOpen, title, message, action, className }) {
  return (
    <div className={cx('flex flex-col items-center justify-center rounded-2xl border border-dashed border-walnut-200 bg-cream-50 px-6 py-16 text-center', className)}>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cream-200 text-walnut-600">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-display text-2xl font-semibold text-charcoal">{title}</h3>
      {message && <p className="mt-2 max-w-md text-sm text-charcoal-muted">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50/50 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="font-display text-2xl font-semibold text-charcoal">{title}</h3>
      {message && <p className="mt-2 max-w-md text-sm text-charcoal-muted">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Badge({ children, tone = 'neutral', className }) {
  const tones = {
    neutral: 'bg-cream-200 text-walnut-800',
    success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    muted: 'bg-stone-100 text-stone-600 ring-1 ring-stone-200',
    dark: 'bg-walnut-800 text-cream-50',
  };
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)}>
      {children}
    </span>
  );
}
