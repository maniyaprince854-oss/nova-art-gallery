import { useId } from 'react';
import { Link } from 'react-router-dom';
import { useCatalogue } from '../context/CatalogueContext';
import useImageUrl from '../hooks/useImageUrl';
import { cx } from '../utils/helpers';

/**
 * Brand mark: a gallery arch framing a four-point "nova" star, in gold on walnut,
 * with a fine inner frame line like a picture mount.
 */
export function LogoMark({ className }) {
  const uid = useId().replace(/:/g, '');
  const gold = `nova-gold-${uid}`;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e7c4" />
          <stop offset="0.55" stopColor="#d9b77e" />
          <stop offset="1" stopColor="#b8894c" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="currentColor" />
      <rect x="3.5" y="3.5" width="57" height="57" rx="12" fill="none" stroke={`url(#${gold})`} strokeOpacity="0.45" strokeWidth="1" />
      {/* gallery arch */}
      <path d="M21 48V29a11 11 0 0 1 22 0v19" fill="none" stroke={`url(#${gold})`} strokeWidth="2.6" strokeLinejoin="round" />
      {/* plinth */}
      <path d="M16.5 48h31" stroke={`url(#${gold})`} strokeWidth="2.6" strokeLinecap="round" />
      {/* nova star */}
      <path d="M32 22.5l1.9 6.6 6.6 1.9-6.6 1.9-1.9 6.6-1.9-6.6-6.6-1.9 6.6-1.9z" fill={`url(#${gold})`} />
      <circle cx="38.2" cy="23.6" r="1.1" fill="#f6e7c4" />
    </svg>
  );
}

/** "Nova Art Gallery" → main "Nova", sub "Art Gallery". Single-word names have no sub line. */
function splitName(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return { main: name.trim(), sub: '' };
  return { main: words[0], sub: words.slice(1).join(' ') };
}

export default function Logo({ light = false, className, to = '/' }) {
  const { settings } = useCatalogue();
  const { url } = useImageUrl(settings.logoImageId);
  const { main, sub } = splitName(settings.companyName);
  return (
    <Link to={to} className={cx('group flex items-center gap-3', className)} aria-label={`${settings.companyName} home`}>
      {url ? (
        <img src={url} alt={settings.companyName} className="h-10 w-auto max-w-[160px] object-contain" />
      ) : (
        <LogoMark className={cx('h-11 w-11 shrink-0 drop-shadow-sm transition-transform duration-300 group-hover:-rotate-3', light ? 'text-walnut-600' : 'text-walnut-800')} />
      )}
      <span className="flex flex-col leading-none">
        <span className={cx('whitespace-nowrap font-display text-[24px] font-bold leading-none tracking-tight sm:text-[27px]', light ? 'text-cream-50' : 'text-charcoal')}>
          {main}
        </span>
        {sub && (
          <span className={cx('mt-1 whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.32em] sm:text-[11.5px]', light ? 'text-beige' : 'text-walnut-500')}>
            {sub}
          </span>
        )}
      </span>
    </Link>
  );
}
