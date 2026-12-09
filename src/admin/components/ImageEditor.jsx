import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Maximize, Minimize, RotateCcw, RotateCw, ZoomIn, ZoomOut, Undo2, Loader2, Move, Wand2 } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import {
  BACKGROUNDS, autoFrame, clampPosition, defaultFraming, drawFramed, edgeColor, fillScale, fitScale,
  loadSourceCanvas, renderFramed, rotateCanvas, supportsCanvasFilter, centre,
} from '../../utils/imageProcessing';
import { cx } from '../../utils/helpers';

/**
 * Frame each uploaded photo to the exact shape used on the website.
 * items: [{ blob, name }]  →  onComplete([{ blob, name }])  (skipped items are left out)
 */
export default function ImageEditor({ items, preset, onComplete, onCancel }) {
  const { width: W, height: H } = preset;
  const [index, setIndex] = useState(0);
  const [src, setSrc] = useState(null);
  const [framing, setFraming] = useState(null);
  const [background, setBackground] = useState('auto');
  const [autoColor, setAutoColor] = useState('#ffffff');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const results = useRef([]);
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const drag = useRef(null);
  const item = items[index];
  const remaining = items.length - index;

  // Load current photo
  useEffect(() => {
    let alive = true;
    setSrc(null);
    setError('');
    loadSourceCanvas(item.blob)
      .then((c) => {
        if (!alive) return;
        setSrc(c);
        setAutoColor(edgeColor(c));
        setFraming(defaultFraming(c, W, H));
        setBackground('auto');
      })
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [item, W, H]);

  // Track preview width
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setFrameWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Draw preview (same routine as the final export → what you see is what you get)
  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !src || !framing || !frameWidth) return undefined;
    const raf = requestAnimationFrame(() => {
      const dpr = window.devicePixelRatio || 1;
      const k = frameWidth / W;
      c.width = Math.round(frameWidth * dpr);
      c.height = Math.round((frameWidth * H / W) * dpr);
      const ctx = c.getContext('2d');
      ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
      drawFramed(ctx, src, W, H, { ...framing, background, autoColor });
    });
    return () => cancelAnimationFrame(raf);
  }, [src, framing, background, autoColor, frameWidth, W, H]);

  const minScale = src ? fitScale(src, W, H) * 0.6 : 0.1;
  const maxScale = src ? fillScale(src, W, H) * 3 : 1;

  const zoomTo = useCallback((next) => {
    if (!src) return;
    setFraming((f) => {
      const s = Math.min(maxScale, Math.max(minScale, next));
      // zoom around the frame centre
      const x = W / 2 - (W / 2 - f.x) * (s / f.scale);
      const y = H / 2 - (H / 2 - f.y) * (s / f.scale);
      return { scale: s, ...clampPosition(src, W, H, s, x, y) };
    });
  }, [src, minScale, maxScale, W, H]);

  const setMode = (mode) => {
    const s = mode === 'fit' ? fitScale(src, W, H) : fillScale(src, W, H);
    setFraming({ scale: s, ...centre(src, W, H, s) });
  };

  const rotate = (cw) => {
    const r = rotateCanvas(src, cw);
    setSrc(r);
    setAutoColor(edgeColor(r));
    setFraming(defaultFraming(r, W, H));
  };

  const onPointerDown = (e) => {
    if (!framing) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: framing.x, y: framing.y };
    setDragging(true);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const k = frameWidth / W;
    const { px, py, x, y } = drag.current;
    setFraming((f) => ({ ...f, ...clampPosition(src, W, H, f.scale, x + (e.clientX - px) / k, y + (e.clientY - py) / k) }));
  };
  const endDrag = () => { drag.current = null; setDragging(false); };

  const onWheel = (e) => {
    if (!framing) return;
    e.preventDefault();
    zoomTo(framing.scale * (e.deltaY < 0 ? 1.06 : 1 / 1.06));
  };
  // React's onWheel is passive; attach a non-passive listener so the page doesn't scroll while zooming
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return undefined;
    c.addEventListener('wheel', onWheel, { passive: false });
    return () => c.removeEventListener('wheel', onWheel);
  });

  const advance = () => {
    if (index + 1 >= items.length) onComplete(results.current);
    else setIndex(index + 1);
  };

  const save = async () => {
    setBusy(true);
    try {
      const blob = await renderFramed(src, preset, { ...framing, background, autoColor });
      results.current.push({ blob, name: item.name });
      advance();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const autoRest = async () => {
    setBusy(true);
    try {
      for (let i = index; i < items.length; i++) {
        try {
          results.current.push({ blob: await autoFrame(items[i].blob, preset), name: items[i].name });
        } catch { /* skip unreadable */ }
      }
      onComplete(results.current);
    } finally {
      setBusy(false);
    }
  };

  const isFit = src && framing && Math.abs(framing.scale - fitScale(src, W, H)) < 1e-6;
  const isFill = src && framing && Math.abs(framing.scale - fillScale(src, W, H)) < 1e-6;
  const zoomPct = src && framing ? Math.round((framing.scale / fitScale(src, W, H)) * 100) : 100;

  return (
    <Modal open onClose={busy ? undefined : onCancel} title={items.length > 1 ? `Adjust photo ${index + 1} of ${items.length}` : 'Adjust photo'} size="full">
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_300px]">
        {/* Preview */}
        <div>
          <div ref={wrapRef} className="relative w-full overflow-hidden rounded-2xl bg-cream-200 shadow-inner" style={{ aspectRatio: `${W} / ${H}` }}>
            <canvas
              ref={canvasRef}
              className={cx('absolute inset-0 h-full w-full touch-none select-none', dragging ? 'cursor-grabbing' : 'cursor-grab')}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            />
            {/* rule-of-thirds guide while dragging */}
            <div className={cx('pointer-events-none absolute inset-0 transition-opacity', dragging ? 'opacity-100' : 'opacity-0')}>
              <div className="absolute inset-y-0 left-1/3 w-px bg-white/70" /><div className="absolute inset-y-0 left-2/3 w-px bg-white/70" />
              <div className="absolute inset-x-0 top-1/3 h-px bg-white/70" /><div className="absolute inset-x-0 top-2/3 h-px bg-white/70" />
            </div>
            {(!src || busy) && !error && (
              <div className="absolute inset-0 flex items-center justify-center bg-cream-100/70"><Loader2 className="h-8 w-8 animate-spin text-walnut-600" /></div>
            )}
            {error && <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm font-medium text-red-600">{error}</div>}
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-charcoal-muted">
            <Move className="h-3.5 w-3.5" /> Drag to position · scroll or use the slider to zoom. This frame is exactly how the photo appears on the website ({preset.ratioLabel}).
          </p>
        </div>

        {/* Controls */}
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-charcoal-muted">Framing</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setMode('fit')} disabled={!src} className={cx('editor-opt', isFit && 'editor-opt-active')}>
                <Minimize className="h-4 w-4" /> Fit whole
              </button>
              <button type="button" onClick={() => setMode('fill')} disabled={!src} className={cx('editor-opt', isFill && 'editor-opt-active')}>
                <Maximize className="h-4 w-4" /> Fill frame
              </button>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-charcoal-muted">
              <span>Zoom</span><span className="font-mono normal-case tracking-normal">{zoomPct}%</span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="icon-btn" onClick={() => zoomTo(framing.scale / 1.15)} disabled={!src} aria-label="Zoom out"><ZoomOut className="h-4 w-4" /></button>
              <input
                type="range"
                aria-label="Zoom"
                min={Math.log(minScale)}
                max={Math.log(maxScale)}
                step="0.001"
                value={framing ? Math.log(framing.scale) : 0}
                onChange={(e) => zoomTo(Math.exp(Number(e.target.value)))}
                disabled={!src}
                className="h-1.5 flex-1 cursor-pointer accent-walnut-700"
              />
              <button type="button" className="icon-btn" onClick={() => zoomTo(framing.scale * 1.15)} disabled={!src} aria-label="Zoom in"><ZoomIn className="h-4 w-4" /></button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-charcoal-muted">Rotate</p>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => rotate(false)} disabled={!src} className="editor-opt" aria-label="Rotate left"><RotateCcw className="h-4 w-4" /></button>
              <button type="button" onClick={() => rotate(true)} disabled={!src} className="editor-opt" aria-label="Rotate right"><RotateCw className="h-4 w-4" /></button>
              <button type="button" onClick={() => { setFraming(defaultFraming(src, W, H)); setBackground('auto'); }} disabled={!src} className="editor-opt" title="Reset"><Undo2 className="h-4 w-4" /></button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-charcoal-muted">Background for empty space</p>
            <div className="grid grid-cols-2 gap-2">
              {BACKGROUNDS.filter((b) => b.id !== 'blur' || supportsCanvasFilter).map((b) => (
                <button key={b.id} type="button" onClick={() => setBackground(b.id)} className={cx('editor-opt justify-start', background === b.id && 'editor-opt-active')}>
                  <span
                    className="h-5 w-5 shrink-0 rounded-full ring-1 ring-black/10"
                    style={{ background: b.id === 'auto' ? autoColor : b.id === 'blur' ? 'linear-gradient(135deg,#c49e78,#f5ecdd,#8b5e3c)' : b.color }}
                  />
                  {b.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-charcoal-muted">Only visible when the photo doesn’t fill the frame.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-walnut-100 bg-cream-50 px-6 py-4 sm:flex-row sm:items-center sm:justify-end">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>
        {items.length > 1 && <Button variant="ghost" onClick={advance} disabled={busy}>Skip this photo</Button>}
        {remaining > 1 && (
          <Button variant="outline" icon={Wand2} onClick={autoRest} disabled={busy || !src}>Auto-fit remaining {remaining}</Button>
        )}
        <Button onClick={save} loading={busy} disabled={!src || !!error}>
          {remaining > 1 ? 'Save & next' : 'Save photo'}
        </Button>
      </div>
    </Modal>
  );
}
