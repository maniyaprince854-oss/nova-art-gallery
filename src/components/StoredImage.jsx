import { useEffect, useState } from 'react';
import { ImageOff, Trees } from 'lucide-react';
import useImageUrl from '../hooks/useImageUrl';
import { cx } from '../utils/helpers';

/**
 * Renders a catalogue image with a loading shimmer and graceful fallback.
 * size="thumb" loads the small copy (cards, lists); the default loads the full photo.
 * priority loads it straight away instead of when it scrolls into view.
 */
export default function StoredImage({ id, alt = '', className, imgClassName, fallback = 'wood', size = 'full', priority = false, ...rest }) {
  const { url, fallback: backupUrl, loading, missing } = useImageUrl(id, size);
  const [src, setSrc] = useState(url);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSrc(url);
    setFailed(false);
    setLoaded(false);
  }, [url]);

  if (loading) return <div className={cx('animate-pulse bg-cream-200', className)} />;

  if (missing || !url || failed) {
    return (
      <div className={cx('flex items-center justify-center bg-gradient-to-br from-cream-200 to-beige-light text-walnut-400', className)} aria-label={alt}>
        {fallback === 'wood' ? <Trees className="h-1/4 max-h-12 w-1/4 max-w-12" strokeWidth={1.2} /> : <ImageOff className="h-6 w-6" />}
      </div>
    );
  }

  return (
    <div className={cx('overflow-hidden', !loaded && 'animate-pulse bg-cream-200', className)}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchpriority={priority ? 'high' : undefined}
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => (backupUrl && src !== backupUrl ? setSrc(backupUrl) : setFailed(true))}
        className={cx('h-full w-full object-cover transition-opacity duration-300', loaded ? 'opacity-100' : 'opacity-0', imgClassName)}
        {...rest}
      />
    </div>
  );
}
