import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import StoredImage from './StoredImage';
import useImageUrl from '../hooks/useImageUrl';
import { cx } from '../utils/helpers';

function ZoomableMain({ id, alt, onOpen }) {
  const { url, fallback } = useImageUrl(id);
  const small = useImageUrl(id, 'thumb'); // usually already loaded from the product card
  const [src, setSrc] = useState(url);
  const [sharp, setSharp] = useState(false);
  const [zoom, setZoom] = useState(null); // {x,y} in %

  useEffect(() => {
    setSrc(url);
    setSharp(false);
  }, [url]);
  const ref = useRef(null);

  const move = (e) => {
    const rect = ref.current.getBoundingClientRect();
    setZoom({
      x: Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100)),
    });
  };

  return (
    <div
      ref={ref}
      className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-2xl bg-cream-200"
      onMouseMove={(e) => e.pointerType !== 'touch' && move(e)}
      onMouseLeave={() => setZoom(null)}
      onClick={onOpen}
    >
      {src ? (
        <>
          {/* Small copy shows instantly; the full-quality photo fades in over it once downloaded. */}
          {small.url && small.url !== src && !sharp && (
            <img src={small.url} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          )}
          <img
            src={src}
            alt={alt}
            draggable={false}
            fetchpriority="high"
            decoding="async"
            onLoad={() => setSharp(true)}
            onError={() => fallback && src !== fallback && setSrc(fallback)}
            className={cx('relative h-full w-full object-cover transition-[transform,opacity] duration-200 ease-out', sharp || !small.url ? 'opacity-100' : 'opacity-0')}
            style={zoom ? { transform: 'scale(2.2)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
        </>
      ) : (
        <StoredImage priority id={id} alt={alt} className="h-full w-full" />
      )}
      <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-offwhite/90 px-3 py-1.5 text-xs font-semibold text-walnut-800 shadow-soft backdrop-blur transition-opacity group-hover:opacity-0">
        <Maximize2 className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Hover to zoom · </span>Tap to expand
      </span>
    </div>
  );
}

function Lightbox({ images, index, setIndex, onClose, alt }) {
  const { url, fallback } = useImageUrl(images[index]);
  const [failedUrl, setFailedUrl] = useState(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef(null);

  const prev = useCallback(() => setIndex((i) => (i - 1 + images.length) % images.length), [images.length, setIndex]);
  const next = useCallback(() => setIndex((i) => (i + 1) % images.length), [images.length, setIndex]);

  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [index]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    document.addEventListener('keydown', onKey);
    const o = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = o;
    };
  }, [onClose, prev, next]);

  const onPointerDown = (e) => {
    if (scale === 1) return;
    drag.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    setOffset({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
  };
  const endDrag = () => { drag.current = null; };
  const zoomTo = (s) => {
    setScale(s);
    if (s === 1) setOffset({ x: 0, y: 0 });
  };

  return createPortal(
    <div className="fixed inset-0 z-[95] flex flex-col bg-walnut-900/95 animate-fade-in" role="dialog" aria-modal="true" aria-label="Image viewer">
      <div className="flex items-center justify-between p-4 text-cream-100">
        <span className="text-sm font-medium">{index + 1} / {images.length}</span>
        <div className="flex items-center gap-1">
          <button onClick={() => zoomTo(Math.max(1, scale - 0.75))} className="lb-btn" aria-label="Zoom out"><ZoomOut className="h-5 w-5" /></button>
          <button onClick={() => zoomTo(Math.min(4, scale + 0.75))} className="lb-btn" aria-label="Zoom in"><ZoomIn className="h-5 w-5" /></button>
          <button onClick={onClose} className="lb-btn" aria-label="Close"><X className="h-6 w-6" /></button>
        </div>
      </div>
      <div
        className={cx('relative flex flex-1 items-center justify-center overflow-hidden px-4', scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onDoubleClick={() => zoomTo(scale > 1 ? 1 : 2.5)}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        {url && (
          <img
            src={failedUrl === url && fallback ? fallback : url}
            onError={() => setFailedUrl(url)}
            alt={alt}
            draggable={false}
            onClick={() => scale === 1 && zoomTo(2.5)}
            className="max-h-full max-w-full select-none rounded-lg object-contain transition-transform duration-200"
            style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
          />
        )}
        {images.length > 1 && (
          <>
            <button onClick={prev} className="lb-btn absolute left-3 top-1/2 -translate-y-1/2 bg-cream-50/10" aria-label="Previous image"><ChevronLeft className="h-7 w-7" /></button>
            <button onClick={next} className="lb-btn absolute right-3 top-1/2 -translate-y-1/2 bg-cream-50/10" aria-label="Next image"><ChevronRight className="h-7 w-7" /></button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-2 overflow-x-auto p-4">
          {images.map((id, i) => (
            <button key={id} onClick={() => setIndex(i)} className={cx('h-[60px] w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition', i === index ? 'ring-beige' : 'opacity-50 ring-transparent hover:opacity-100')}>
              <StoredImage size="thumb" id={id} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}

export default function ImageGallery({ images = [], primaryImageId, alt = '' }) {
  // Primary image first, others after in their saved order.
  const ordered = primaryImageId && images.includes(primaryImageId)
    ? [primaryImageId, ...images.filter((i) => i !== primaryImageId)]
    : images;
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touch = useRef(null);

  useEffect(() => setIndex(0), [images.join('|'), primaryImageId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ordered.length) {
    return <StoredImage id={null} alt={alt} className="aspect-[4/3] w-full rounded-2xl" />;
  }

  const go = (d) => setIndex((i) => (i + d + ordered.length) % ordered.length);

  return (
    <div className="flex flex-col gap-4">
      <div
        className="relative"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <ZoomableMain key={ordered[index]} id={ordered[index]} alt={alt} onOpen={() => setLightbox(true)} />
        {ordered.length > 1 && (
          <>
            <button onClick={() => go(-1)} className="gallery-arrow left-3" aria-label="Previous image"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => go(1)} className="gallery-arrow right-3" aria-label="Next image"><ChevronRight className="h-5 w-5" /></button>
          </>
        )}
      </div>
      {ordered.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {ordered.map((id, i) => (
            <button
              key={id}
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              className={cx(
                'aspect-[4/3] overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-offwhite transition',
                i === index ? 'ring-walnut-600' : 'opacity-70 ring-transparent hover:opacity-100',
              )}
            >
              <StoredImage size="thumb" id={id} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
      )}
      {lightbox && <Lightbox images={ordered} index={index} setIndex={setIndex} onClose={() => setLightbox(false)} alt={alt} />}
    </div>
  );
}
