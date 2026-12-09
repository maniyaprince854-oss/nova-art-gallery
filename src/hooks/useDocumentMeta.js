import { useEffect } from 'react';
import { useCatalogue } from '../context/CatalogueContext';
import { getImageUrl } from '../storage/imageStorage';

/** Applies SEO title / meta description / favicon from settings. Optional page title prefix. */
export function useSiteMeta() {
  const { settings } = useCatalogue();

  useEffect(() => {
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = settings.metaDescription || '';
  }, [settings.metaDescription]);

  useEffect(() => {
    let alive = true;
    const link = document.getElementById('app-favicon');
    if (!link) return undefined;
    if (!settings.faviconImageId) {
      link.href = `${import.meta.env.BASE_URL}favicon.svg`;
      return undefined;
    }
    getImageUrl(settings.faviconImageId).then((url) => {
      if (alive) link.href = url || `${import.meta.env.BASE_URL}favicon.svg`;
    });
    return () => {
      alive = false;
    };
  }, [settings.faviconImageId]);
}

export function usePageTitle(title) {
  const { settings } = useCatalogue();
  useEffect(() => {
    const base = settings.seoTitle || settings.companyName;
    document.title = title ? `${title} | ${settings.companyName}` : base;
  }, [title, settings.seoTitle, settings.companyName]);
}
