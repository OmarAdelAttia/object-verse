import { createInstance, type i18n as I18n } from 'i18next';
import ICU from 'i18next-icu';
import { initReactI18next } from 'react-i18next';
import type abstraction from '@/locales/en/abstraction.json';
import type classesAndObjects from '@/locales/en/classes-and-objects.json';
import type encapsulation from '@/locales/en/encapsulation.json';
import type inheritance from '@/locales/en/inheritance.json';
import type namesAndObjects from '@/locales/en/names-and-objects.json';
import type objectRelationships from '@/locales/en/object-relationships.json';
import type polymorphism from '@/locales/en/polymorphism.json';
import type ui from '@/locales/en/ui.json';
import { DEFAULT_LOCALE, type AvailableLocale } from './locales.ts';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'ui';
    resources: {
      ui: typeof ui;
      'classes-and-objects': typeof classesAndObjects;
      encapsulation: typeof encapsulation;
      abstraction: typeof abstraction;
      inheritance: typeof inheritance;
      polymorphism: typeof polymorphism;
      'object-relationships': typeof objectRelationships;
      'names-and-objects': typeof namesAndObjects;
    };
  }
}

type Dictionary = Record<string, unknown>;
type DictionaryLoader = () => Promise<{ default: Dictionary }>;

/**
 * `ui.json` holds the words of the interface and of the cars, which the start page shows. Words that
 * only the pictures of one lesson need are in a dictionary named after it. Each file is a chunk of
 * its own, so a visitor downloads only the dictionaries they read.
 */
const dictionaries = import.meta.glob<{ default: Dictionary }>('../locales/*/*.json');

export async function createI18n(): Promise<I18n> {
  const instance = createInstance();
  await instance
    .use(new ICU({ parseErrorHandler: (_error, _key, message) => message }))
    .use(initReactI18next)
    .init({
      ns: ['ui'],
      defaultNS: 'ui',
      fallbackLng: DEFAULT_LOCALE,
      resources: {},
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
  return instance;
}

export async function loadDictionary(i18n: I18n, locale: string, name: string): Promise<void> {
  if (i18n.hasResourceBundle(locale, name)) return;
  const load = dictionaries[`../locales/${locale}/${name}.json`] as DictionaryLoader | undefined;
  if (!load) throw new Error(`No dictionary "${name}" for the locale "${locale}"`);
  i18n.addResourceBundle(locale, name, (await load()).default);
}

/** Loads a dictionary if needed and then switches to it, so untranslated keys never show. */
export async function activateLocale(i18n: I18n, locale: AvailableLocale): Promise<void> {
  await loadDictionary(i18n, locale, 'ui');
  await i18n.changeLanguage(locale);
}
