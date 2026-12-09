import { ImageOff, Trees } from 'lucide-react';
import useImageUrl from '../hooks/useImageUrl';
import { cx } from '../utils/helpers';

/** Renders an image stored in IndexedDB, with loading shimmer and graceful fallback. */
export default function StoredImage({ id, alt = '', className, imgClassName, fallback = 'wood', ...rest }) {
  const { url, loading, missing } = useImageUrl(id);

  if (loading) return <div className={cx('animate-pulse bg-cream-200', className)} />;

  if (missing || !url) {
    return (
      <div className={cx('flex items-center justify-center bg-gradient-to-br from-cream-200 to-beige-light text-walnut-400', className)} aria-label={alt}>
        {fallback === 'wood' ? <Trees className="h-1/4 max-h-12 w-1/4 max-w-12" strokeWidth={1.2} /> : <ImageOff className="h-6 w-6" />}
      </div>
    );
  }

  return (
    <div className={cx('overflow-hidden', className)}>
      <img src={url} alt={alt} loading="lazy" draggable={false} className={cx('h-full w-full object-cover', imgClassName)} {...rest} />
    </div>
  );
}
