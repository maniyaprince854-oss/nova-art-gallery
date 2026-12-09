// Canvas helpers that turn any uploaded photo into an image with the exact frame
// shape the website displays, so nothing is cropped unexpectedly.

/** Output sizes per place an image is shown. Display components use the same ratios. */
export const IMAGE_PRESETS = {
  product: { width: 1600, height: 1200, label: 'Product photo', ratioLabel: '4 : 3' },
  category: { width: 1600, height: 1000, label: 'Category cover', ratioLabel: '16 : 10' },
  about: { width: 1600, height: 1200, label: 'About image', ratioLabel: '4 : 3' },
  hero: { width: 1920, height: 1080, label: 'Banner image', ratioLabel: '16 : 9' },
};

export const BACKGROUNDS = [
  { id: 'auto', label: 'Auto colour' },
  { id: 'white', label: 'White', color: '#ffffff' },
  { id: 'cream', label: 'Cream', color: '#f5ecdd' },
  { id: 'blur', label: 'Blurred photo' },
];

const MAX_SOURCE = 4000;

/** Load any image blob into a canvas (EXIF orientation applied by the browser). */
export async function loadSourceCanvas(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.decoding = 'async';
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('This image could not be read. Try a JPG or PNG file.'));
      i.src = url;
    });
    let w = img.naturalWidth || 1600;
    let h = img.naturalHeight || 1200;
    const s = Math.min(1, MAX_SOURCE / Math.max(w, h));
    w = Math.round(w * s);
    h = Math.round(h * s);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function rotateCanvas(src, clockwise = true) {
  const c = document.createElement('canvas');
  c.width = src.height;
  c.height = src.width;
  const ctx = c.getContext('2d');
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate(((clockwise ? 90 : -90) * Math.PI) / 180);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return c;
}

/** Average colour of the photo's outer border — a good background for product shots. */
export function edgeColor(src) {
  const n = 48;
  const c = document.createElement('canvas');
  c.width = n;
  c.height = n;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0, n, n);
  const { data } = ctx.getImageData(0, 0, n, n);
  let r = 0, g = 0, b = 0, count = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (x > 1 && x < n - 2 && y > 1 && y < n - 2) continue;
      const i = (y * n + x) * 4;
      if (data[i + 3] < 20) { r += 255; g += 255; b += 255; } // transparent → white
      else { r += data[i]; g += data[i + 1]; b += data[i + 2]; }
      count++;
    }
  }
  return `rgb(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)})`;
}

export const supportsCanvasFilter = (() => {
  try {
    return typeof document !== 'undefined' && 'filter' in document.createElement('canvas').getContext('2d');
  } catch {
    return false;
  }
})();

export const fitScale = (src, W, H) => Math.min(W / src.width, H / src.height);
export const fillScale = (src, W, H) => Math.max(W / src.width, H / src.height);

/** Keep the image covering the frame on any axis where it is larger; centre it otherwise. */
export function clampPosition(src, W, H, scale, x, y) {
  const sw = src.width * scale;
  const sh = src.height * scale;
  const cx = sw >= W ? Math.min(0, Math.max(W - sw, x)) : (W - sw) / 2;
  const cy = sh >= H ? Math.min(0, Math.max(H - sh, y)) : (H - sh) / 2;
  return { x: cx, y: cy };
}

/** Sensible starting framing: fill when the photo is already almost the right shape, otherwise show it whole. */
export function defaultFraming(src, W, H) {
  const ratioDiff = Math.abs(src.width / src.height - W / H) / (W / H);
  const scale = ratioDiff < 0.06 ? fillScale(src, W, H) : fitScale(src, W, H);
  return { scale, ...centre(src, W, H, scale) };
}

export function centre(src, W, H, scale) {
  return { x: (W - src.width * scale) / 2, y: (H - src.height * scale) / 2 };
}

/** Draw the framed result. Coordinates are in output pixels; ctx may be pre-scaled for previews. */
export function drawFramed(ctx, src, W, H, { scale, x, y, background, autoColor }) {
  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  const bg = BACKGROUNDS.find((b) => b.id === background);
  if (background === 'blur' && supportsCanvasFilter) {
    const s = fillScale(src, W, H) * 1.15;
    ctx.fillStyle = autoColor;
    ctx.fillRect(0, 0, W, H);
    ctx.filter = `blur(${Math.round(W / 40)}px)`;
    ctx.drawImage(src, (W - src.width * s) / 2, (H - src.height * s) / 2, src.width * s, src.height * s);
    ctx.filter = 'none';
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = bg?.color || autoColor || '#ffffff';
    ctx.fillRect(0, 0, W, H);
  }
  ctx.drawImage(src, x, y, src.width * scale, src.height * scale);
  ctx.restore();
}

export async function renderFramed(src, preset, framing) {
  const { width: W, height: H } = preset;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  drawFramed(c.getContext('2d'), src, W, H, framing);
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.88));
  if (!blob) throw new Error('Could not process the image');
  return blob;
}

/** One-shot automatic processing (used for "auto-fit the rest"). */
export async function autoFrame(blob, preset, { fill = false } = {}) {
  const src = await loadSourceCanvas(blob);
  const { width: W, height: H } = preset;
  const framing = fill ? { scale: fillScale(src, W, H), ...centre(src, W, H, fillScale(src, W, H)) } : defaultFraming(src, W, H);
  return renderFramed(src, preset, { ...framing, background: 'auto', autoColor: edgeColor(src) });
}
