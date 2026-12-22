import { useMemo } from 'react';
import { formattingLocale } from './locales.ts';
import { useLocale } from './useLocale.ts';

/**
 * Writes a number for the language of the page, such as cups or a speed in a lesson. Arabic uses
 * Western digits, as the code beside it does.
 */
export function numberFormat(locale: string): (value: number) => string {
  const format = new Intl.NumberFormat(formattingLocale(locale));
  return (value) => format.format(value);
}

export function useNumberFormat(): (value: number) => string {
  const locale = useLocale();
  return useMemo(() => numberFormat(locale), [locale]);
}
