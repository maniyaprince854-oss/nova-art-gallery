import { useRef, useState } from 'react';
import { Crop, ImagePlus, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import StoredImage from '../../components/StoredImage';
import ImageEditor from './ImageEditor';
import { ACCEPTED_TYPES, getImageBlob, saveImage, uploadImage, validateImageFile } from '../../storage/imageStorage';
import { useToast } from '../../context/ToastContext';
import { cx } from '../../utils/helpers';

/**
 * Upload/replace/adjust/remove a single image. Calls onChange(newId | '').
 * With a `preset` (from IMAGE_PRESETS) every upload is framed in the editor to that exact shape;
 * without one (logo, favicon) the file is stored as-is (compressed), transparency kept.
 */
export default function SingleImageUpload({ value, onChange, preset, aspect, label = 'Upload image', compress, fit = 'cover', className }) {
  const toast = useToast();
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const frameAspect = preset ? { aspectRatio: `${preset.width} / ${preset.height}` } : undefined;

  const pick = async (file) => {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      toast.error(err);
      return;
    }
    if (preset) {
      setEditing([{ blob: file, name: file.name }]);
      return;
    }
    setBusy(true);
    try {
      await onChange(await uploadImage(file, compress));
    } catch (e) {
      toast.error(e.message || 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  const adjust = async () => {
    const blob = await getImageBlob(value);
    if (blob) setEditing([{ blob, name: 'adjusted.jpg' }]);
    else toast.error('This image could not be loaded.');
  };

  const onEdited = async (results) => {
    setEditing(null);
    if (!results.length) return;
    setBusy(true);
    try {
      await onChange(await saveImage(results[0].blob, results[0].name));
    } catch (e) {
      toast.error(e.message || 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={className}>
      <div
        className={cx('group relative overflow-hidden rounded-2xl border-2 border-dashed border-walnut-200 bg-cream-50', !preset && aspect)}
        style={frameAspect}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files?.[0]); }}
      >
        {value ? (
          <StoredImage id={value} alt="" className="h-full w-full" imgClassName={fit === 'contain' ? '!object-contain p-4' : ''} />
        ) : (
          <button type="button" onClick={() => ref.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-2 text-charcoal-muted transition hover:bg-cream-100 hover:text-walnut-700">
            <ImagePlus className="h-7 w-7" />
            <span className="text-sm font-semibold">{label}</span>
            <span className="text-xs">Click or drop a file{preset ? ` · framed to ${preset.ratioLabel}` : ''}</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70"><Loader2 className="h-7 w-7 animate-spin text-walnut-600" /></div>
        )}
      </div>
      {value && (
        <div className="mt-2 flex flex-wrap gap-2">
          {preset && (
            <button type="button" onClick={adjust} className="inline-flex items-center gap-1.5 rounded-full border border-walnut-200 bg-white px-3 py-1.5 text-xs font-semibold text-walnut-800 hover:bg-walnut-50">
              <Crop className="h-3.5 w-3.5" /> Adjust
            </button>
          )}
          <button type="button" onClick={() => ref.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border border-walnut-200 bg-white px-3 py-1.5 text-xs font-semibold text-walnut-800 hover:bg-walnut-50">
            <RefreshCw className="h-3.5 w-3.5" /> Replace
          </button>
          <button type="button" onClick={() => onChange('')} className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">
            <Trash2 className="h-3.5 w-3.5" /> Remove
          </button>
        </div>
      )}
      <input ref={ref} type="file" accept={ACCEPTED_TYPES.join(',')} className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
      {editing && <ImageEditor items={editing} preset={preset} onComplete={onEdited} onCancel={() => setEditing(null)} />}
    </div>
  );
}
