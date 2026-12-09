import { useEffect, useState } from 'react';
import { getImageUrl } from '../storage/imageStorage';

/** Resolve an IndexedDB image id to an object URL. Returns { url, loading, missing }. */
export default function useImageUrl(id) {
  const [state, setState] = useState({ url: null, loading: !!id, missing: !id });

  useEffect(() => {
    let alive = true;
    if (!id) {
      setState({ url: null, loading: false, missing: true });
      return undefined;
    }
    setState((s) => ({ ...s, loading: true }));
    getImageUrl(id)
      .then((url) => alive && setState({ url, loading: false, missing: !url }))
      .catch(() => alive && setState({ url: null, loading: false, missing: true }));
    return () => {
      alive = false;
    };
  }, [id]);

  return state;
}
