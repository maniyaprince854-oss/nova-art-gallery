import { useEffect, useState } from 'react';
import { getImageSources } from '../storage/imageStorage';

/**
 * Resolve an image id to where it can be loaded from.
 * size: 'full' (default) or 'thumb' (small copy for cards/lists).
 * Returns { url, fallback, loading, missing }.
 */
export default function useImageUrl(id, size = 'full') {
  const [state, setState] = useState({ url: null, fallback: null, loading: !!id, missing: !id });

  useEffect(() => {
    let alive = true;
    if (!id) {
      setState({ url: null, fallback: null, loading: false, missing: true });
      return undefined;
    }
    setState((s) => ({ ...s, loading: true }));
    getImageSources(id, size)
      .then((r) => alive && setState({ url: r?.src || null, fallback: r?.fallback || null, loading: false, missing: !r?.src }))
      .catch(() => alive && setState({ url: null, fallback: null, loading: false, missing: true }));
    return () => {
      alive = false;
    };
  }, [id, size]);

  return state;
}
