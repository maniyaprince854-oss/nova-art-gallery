import { forwardRef } from 'react';
import { cx } from '../../utils/helpers';

const base =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal-muted/60 transition focus:outline-none focus:ring-2 focus:ring-walnut-300 focus:border-walnut-400';

export function Field({ label, required, error, hint, children, className, htmlFor }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-charcoal-light">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-charcoal-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef(function Input({ className, error, ...props }, ref) {
  return <input ref={ref} data-error={error ? 'true' : undefined} className={cx(base, error ? 'border-red-300' : 'border-walnut-200', className)} {...props} />;
});

export const Textarea = forwardRef(function Textarea({ className, error, rows = 4, ...props }, ref) {
  return (
    <textarea ref={ref} rows={rows} className={cx(base, 'resize-y', error ? 'border-red-300' : 'border-walnut-200', className)} {...props} />
  );
});

export const Select = forwardRef(function Select({ className, error, children, ...props }, ref) {
  return (
    <select ref={ref} className={cx(base, 'cursor-pointer pr-9', error ? 'border-red-300' : 'border-walnut-200', className)} {...props}>
      {children}
    </select>
  );
});

export function Toggle({ checked, onChange, label, description, id }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-walnut-100 bg-white px-4 py-3">
      <span>
        <span className="block text-sm font-semibold text-charcoal-light">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-charcoal-muted">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input id={id} type="checkbox" className="peer sr-only" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-11 rounded-full bg-stone-300 transition peer-checked:bg-walnut-600 peer-focus-visible:ring-2 peer-focus-visible:ring-walnut-300" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function Card({ title, description, children, className, actions }) {
  return (
    <section className={cx('rounded-2xl border border-walnut-100 bg-white p-5 shadow-soft sm:p-6', className)}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-2xl font-semibold text-charcoal">{title}</h2>}
            {description && <p className="mt-1 text-sm text-charcoal-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
