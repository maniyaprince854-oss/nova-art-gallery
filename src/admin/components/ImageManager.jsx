import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Star, Trash2, UploadCloud, Loader2, GripVertical, Crop } from 'lucide-react';
import StoredImage from '../../components/StoredImage';
import ImageEditor from './ImageEditor';
import { ACCEPTED_TYPES, getImageBlob, saveImage, validateImageFile } from '../../storage/imageStorage';
import { IMAGE_PRESETS } from '../../utils/imageProcessing';
import { useToast } from '../../context/ToastContext';
import { cx } from '../../utils/helpers';

const PRESET = IMAGE_PRESETS.product;

/**
 * Multi-image manager: upload (click/drag-drop) → frame each photo in the editor → preview,
 * set primary, adjust, remove, reorder (drag or arrows).
 */
export default function ImageManager({ images, primaryImageId, onChange, onUploaded, onRemoved, max = 12, error }) {
  const toast = useToast();
  const inputRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [editing, setEditing] = useState(null); // { items, replaceId? }

  const handleFiles = (fileList) => {
    const files = [...fileList];
    if (!files.length) return;
    const room = max - images.length;
    if (room <= 0) {
      toast.error(`You can upload up to ${max} images per product.`);
      return;
    }
    const accepted = [];
    for (const f of files.slice(0, room)) {
      const err = validateImageFile(f);
      if (err) toast.error(err);
      else accepted.push({ blob: f, name: f.name });
    }
    if (files.length > room) toast.info(`Only ${room} more image(s) allowed — extra files were skipped.`);
    if (accepted.length) setEditing({ items: accepted });
  };

  const adjust = async (id) => {
    const blob = await getImageBlob(id);
    if (!blob) {
      toast.error('This image could not be loaded.');
      return;
    }
    setEditing({ items: [{ blob, name: 'adjusted.jpg' }], replaceId: id });
  };

  const onEdited = async (results) => {
    const { replaceId } = editing;
    setEditing(null);
    if (!results.length) return;
    setSaving(true);
    try {
      const ids = [];
      for (const r of results) {
        const id = await saveImage(r.blob, r.name);
        onUploaded?.(id);
        ids.push(id);
      }
      if (replaceId) {
        const newId = ids[0];
        onChange({
          images: images.map((i) => (i === replaceId ? newId : i)),
          primaryImageId: primaryImageId === replaceId ? newId : primaryImageId,
        });
        onRemoved?.(replaceId);
        toast.success('Photo adjusted');
      } else {
        const next = [...images, ...ids];
        onChange({ images: next, primaryImageId: primaryImageId && next.includes(primaryImageId) ? primaryImageId : next[0] });
        toast.success(`${ids.length} photo${ids.length > 1 ? 's' : ''} added`);
      }
    } catch (e) {
      toast.error(e.message || 'Could not save the image');
    } finally {
      setSaving(false);
    }
  };

  const remove = (id) => {
    const next = images.filter((i) => i !== id);
    onChange({ images: next, primaryImageId: id === primaryImageId ? next[0] || '' : primaryImageId });
    onRemoved?.(id);
  };

  const move = (from, to) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange({ images: next, primaryImageId });
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); if (dragIndex === null) setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (dragIndex === null && e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        className={cx(
          'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition',
          dragOver ? 'border-walnut-500 bg-walnut-50' : error ? 'border-red-300 bg-red-50/40' : 'border-walnut-200 bg-cream-50 hover:border-walnut-400 hover:bg-cream-100',
        )}
      >
        {saving ? <Loader2 className="h-8 w-8 animate-spin text-walnut-600" /> : <UploadCloud className="h-8 w-8 text-walnut-500" />}
        <p className="mt-3 text-sm font-semibold text-charcoal">{saving ? 'Saving photos…' : 'Click to upload or drag & drop photos'}</p>
        <p className="mt-1 text-xs text-charcoal-muted">
          Any size or shape — you’ll frame each photo to the website’s {PRESET.ratioLabel} format before it’s saved · JPG, PNG, WEBP · up to {max} photos
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_TYPES.join(',')}
          className="hidden"
          onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
        />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}

      {images.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((id, i) => {
            const primary = id === primaryImageId;
            return (
              <li
                key={id}
                draggable
                onDragStart={(e) => { setDragIndex(i); e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (dragIndex !== null) move(dragIndex, i); setDragIndex(null); }}
                onDragEnd={() => setDragIndex(null)}
                className={cx(
                  'group relative overflow-hidden rounded-xl border-2 bg-white transition',
                  primary ? 'border-walnut-600' : 'border-walnut-100',
                  dragIndex === i && 'opacity-40',
                )}
              >
                <StoredImage size="thumb" id={id} alt={`Product image ${i + 1}`} className="aspect-[4/3] w-full" />
                <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-charcoal-light">
                  <GripVertical className="h-3 w-3 cursor-grab" /> {i + 1}
                </span>
                {primary && (
                  <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-walnut-700 px-2 py-0.5 text-[11px] font-semibold text-cream-50">
                    <Star className="h-3 w-3 fill-current" /> Primary
                  </span>
                )}
                <div className="flex items-center justify-between gap-1 border-t border-walnut-100 bg-white p-1.5">
                  <div className="flex">
                    <button type="button" className="icon-btn h-8 w-8" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move left"><ArrowLeft className="h-4 w-4" /></button>
                    <button type="button" className="icon-btn h-8 w-8" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} aria-label="Move right"><ArrowRight className="h-4 w-4" /></button>
                  </div>
                  <div className="flex">
                    <button type="button" className="icon-btn h-8 w-8" onClick={() => adjust(id)} aria-label="Adjust photo" title="Adjust framing">
                      <Crop className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className={cx('icon-btn h-8 w-8', primary && 'text-walnut-700')}
                      onClick={() => onChange({ images, primaryImageId: id })}
                      aria-label="Set as primary image"
                      title="Set as primary"
                    >
                      <Star className={cx('h-4 w-4', primary && 'fill-current')} />
                    </button>
                    <button type="button" className="icon-btn h-8 w-8 hover:!bg-red-50 hover:!text-red-600" onClick={() => remove(id)} aria-label="Remove image" title="Remove">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && <ImageEditor items={editing.items} preset={PRESET} onComplete={onEdited} onCancel={() => setEditing(null)} />}
    </div>
  );
}
