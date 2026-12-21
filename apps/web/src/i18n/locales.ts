/**
 * Every human language the platform is designed for. Only `available` locales have a dictionary and
 * lesson content, and only those appear in the language switch. To add one, write its files and
 * change its status here.
 */
export const LOCALES = {
  en: { name: 'English', direction: 'ltr', status: 'available' },
  ar: { name: 'العربية', direction: 'rtl', status: 'available' },
  fr: { name: 'Français', direction: 'ltr', status: 'planned' },
  de: { name: 'Deutsch', direction: 'ltr', status: 'planned' },
  ja: { name: '日本語', direction: 'ltr', status: 'planned' },
  'zh-CN': { name: '简体中文', direction: 'ltr', status: 'planned' },
  'zh-TW': { name: '繁體中文', direction: 'ltr', status: 'planned' },
  es: { name: 'Español', direction: 'ltr', status: 'planned' },
} as const satisfies Record<
  string,
  { name: string; direction: 'ltr' | 'rtl'; status: 'available' | 'planned' }
>;

export type Locale = keyof typeof LOCALES;
export type AvailableLocale = {
  [Key in Locale]: (typeof LOCALES)[Key]['status'] extends 'available' ? Key : never;
}[Locale];

export const DEFAULT_LOCALE: AvailableLocale = 'en';

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && Object.hasOwn(LOCALES, value);

export const isAvailableLocale = (value: unknown): value is AvailableLocale =>
  isLocale(value) && LOCALES[value].status === 'available';

export const AVAILABLE_LOCALES: readonly AvailableLocale[] =
  Object.keys(LOCALES).filter(isAvailableLocale);

/** Picks the first preferred language that is available, matching `ar-EG` to `ar`. */
export function negotiateLocale(preferred: readonly string[]): AvailableLocale {
  for (const tag of preferred) {
    const language = tag.split('-')[0];
    const match = [tag, language].find(isAvailableLocale);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}

/**
 * Locale for `Intl` formatters. Arabic uses Western digits here so that a number in a sentence
 * looks the same as that number in the code beside it.
 */
export const formattingLocale = (locale: string): string =>
  locale === 'ar' ? 'ar-u-nu-latn' : locale;
