import { useParams } from 'react-router';
import {
  DEFAULT_LOCALE,
  formattingLocale,
  isAvailableLocale,
  type AvailableLocale,
} from './locales.ts';

/** The language of the current page. The URL is the single source of truth. */
export function useLocale(): AvailableLocale {
  const { locale } = useParams();
  return isAvailableLocale(locale) ? locale : DEFAULT_LOCALE;
}

export const formatList = (locale: string, items: readonly string[]): string =>
  new Intl.ListFormat(formattingLocale(locale), { type: 'conjunction' }).format(items);
