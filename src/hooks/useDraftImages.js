import { useCallback, useEffect, useRef } from 'react';
import { deleteImages } from '../storage/imageStorage';

/**
 * Tracks images uploaded during an editing session that have not been saved yet,
 * so they can be cleaned out of IndexedDB if the user discards their changes.
 */
export default function useDraftImages() {
  const drafts = useRef(new Set());
  const committed = useRef(false);

  const track = useCallback((id) => drafts.current.add(id), []);

  /** Remove an image from the form. Unsaved uploads are deleted immediately. */
  const discard = useCallback((id) => {
    if (drafts.current.has(id)) {
      drafts.current.delete(id);
      deleteImages([id]).catch(console.error);
    }
  }, []);

  const commit = useCallback(() => {
    committed.current = true;
    drafts.current.clear();
  }, []);

  useEffect(
    () => () => {
      if (!committed.current && drafts.current.size) {
        deleteImages([...drafts.current]).catch(console.error);
      }
    },
    [],
  );

  return { track, discard, commit };
}
