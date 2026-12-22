import { useMemo } from 'react';
import { formattingLocale } from '@/i18n/locales.ts';
import { useLocale } from '@/i18n/useLocale.ts';

/** Writes a number of cups. Arabic uses Western digits, as the code beside it does. */
export function numberFormat(locale: string): (value: number) => string {
  const format = new Intl.NumberFormat(formattingLocale(locale));
  return (value) => format.format(value);
}

export function useNumberFormat(): (value: number) => string {
  const locale = useLocale();
  return useMemo(() => numberFormat(locale), [locale]);
}
