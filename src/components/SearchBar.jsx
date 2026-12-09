import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { cx } from '../utils/helpers';

/**
 * Controlled when `value` + `onChange` are given (live filtering);
 * otherwise submits to /products?q=…
 */
export default function SearchBar({ value, onChange, placeholder = 'Search by product name or code…', className, autoFocus, onSubmitted }) {
  const navigate = useNavigate();
  const controlled = typeof onChange === 'function';
  const [local, setLocal] = useState(value || '');

  useEffect(() => {
    if (controlled) setLocal(value || '');
  }, [value, controlled]);

  const update = (v) => {
    setLocal(v);
    if (controlled) onChange(v);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!controlled) {
      const q = local.trim();
      navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
      onSubmitted?.();
    }
  };

  return (
    <form onSubmit={submit} role="search" className={cx('relative', className)}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-walnut-400" />
      <input
        type="search"
        value={local}
        autoFocus={autoFocus}
        onChange={(e) => update(e.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        className="h-12 w-full rounded-full border border-walnut-200 bg-white pl-11 pr-10 text-sm text-charcoal placeholder:text-charcoal-muted/70 focus:border-walnut-400 focus:outline-none focus:ring-2 focus:ring-walnut-200 [&::-webkit-search-cancel-button]:hidden"
      />
      {local && (
        <button type="button" onClick={() => update('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-charcoal-muted hover:bg-cream-200" aria-label="Clear search">
          <X className="h-4 w-4" />
        </button>
      )}
    </form>
  );
}
