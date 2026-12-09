import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cx } from '../../utils/helpers';

const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', full: 'max-w-6xl' };

export default function Modal({ open, onClose, title, children, size = 'md', footer, className }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-walnut-900/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div
        className={cx(
          'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-offwhite shadow-lift animate-fade-up sm:rounded-2xl',
          SIZES[size],
          className,
        )}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-walnut-100 px-6 py-4">
            <h3 className="font-display text-2xl font-semibold text-charcoal">{title}</h3>
            <button onClick={onClose} className="rounded-full p-2 text-charcoal-muted hover:bg-walnut-50 hover:text-charcoal" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="flex flex-col-reverse gap-2 border-t border-walnut-100 bg-cream-50 px-6 py-4 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
