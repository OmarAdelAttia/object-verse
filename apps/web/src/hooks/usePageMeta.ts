import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { AVAILABLE_LOCALES } from '@/i18n/locales.ts';

/** Sets the title, the description and links to the other language versions of this page. */
export function usePageMeta(title: string, description: string): void {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);

    const links = AVAILABLE_LOCALES.map((locale) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = locale;
      link.href = window.location.origin + pathname.replace(/^\/[^/]+/, `/${locale}`);
      return link;
    });
    document.head.append(...links);
    return () => links.forEach((link) => link.remove());
  }, [title, description, pathname]);
}
