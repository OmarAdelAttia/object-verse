import modules from '@content/curriculum/modules.json';
import { TYPE, parse, type MessageFormatElement } from '@formatjs/icu-messageformat-parser';
import { PROGRAMMING_LANGUAGE_IDS } from '@objectverse/language-adapters';
import { describe, expect, it } from 'vitest';
import { activateLocale, createI18n } from '@/i18n/i18n.ts';
import {
  AVAILABLE_LOCALES,
  DEFAULT_LOCALE,
  LOCALES,
  formattingLocale,
  isAvailableLocale,
  isLocale,
  negotiateLocale,
} from '@/i18n/locales.ts';
import { formatList } from '@/i18n/useLocale.ts';

type Dictionary = Readonly<Record<string, unknown>>;
const files = import.meta.glob<Dictionary>('../src/locales/*/*.json', {
  eager: true,
  import: 'default',
});

/** All messages of a language, with keys like `ui:lesson.back`. */
const messagesIn = (locale: string): ReadonlyMap<string, string> =>
  new Map(
    Object.entries(files).flatMap(([path, dictionary]) => {
      const [folder, file = ''] = path.split('/').slice(-2);
      return folder === locale ? messages(dictionary, `${file.replace('.json', '')}:`) : [];
    }),
  );

/** The lessons and the curriculum in every language, as their files give them. */
const contentFiles = import.meta.glob<unknown>(
  ['@content/lessons/*/*.json', '@content/curriculum/*.json'],
  { eager: true, import: 'default' },
);

/** Every text of a file of the content, wherever it stands. */
function textsOf(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (typeof value !== 'object' || value === null) return [];
  return Object.values(value).flatMap(textsOf);
}

function messages(dictionary: Dictionary, prefix = ''): [key: string, message: string][] {
  return Object.entries(dictionary).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[prefix + key, value]]
      : messages(value as Dictionary, `${prefix}${key}.`),
  );
}

/** Names and kinds of the values a message needs, including those inside plurals and selects. */
function values(elements: readonly MessageFormatElement[]): string[] {
  const found = elements.flatMap((element) => {
    switch (element.type) {
      case TYPE.argument:
        return [element.value];
      case TYPE.select:
      case TYPE.plural:
        return [
          element.value,
          ...Object.values(element.options).flatMap((option) => values(option.value)),
        ];
      default:
        return [];
    }
  });
  return [...new Set(found)].sort();
}

/**
 * Keys whose message puts the count of a plural right before a value, as an unquoted `#{jar}` does:
 * inside a plural, ICU reads `#` as the count, so "object #{jar}" would say "object 12" for the
 * object 2 of one name. The sign itself is written `'#'`.
 */
function countsBeforeValues(elements: readonly MessageFormatElement[]): number {
  return elements.reduce((found, element, index) => {
    const isGlued = element.type === TYPE.pound && elements[index + 1]?.type === TYPE.argument;
    const inside =
      element.type === TYPE.select || element.type === TYPE.plural
        ? Object.values(element.options).reduce(
            (sum, option) => sum + countsBeforeValues(option.value),
            0,
          )
        : 0;
    return found + (isGlued ? 1 : 0) + inside;
  }, 0);
}

/** The branches of each select on the programming language, also inside plurals and selects. */
function languageBranches(elements: readonly MessageFormatElement[]): string[][] {
  return elements.flatMap((element) => {
    if (element.type !== TYPE.select && element.type !== TYPE.plural) return [];
    const inside = Object.values(element.options).flatMap((option) =>
      languageBranches(option.value),
    );
    return element.type === TYPE.select && element.value === 'language'
      ? [Object.keys(element.options), ...inside]
      : inside;
  });
}

describe('dictionaries', () => {
  const english = messagesIn(DEFAULT_LOCALE);

  it('exist for every available language and for no other', () => {
    const folders = new Set(Object.keys(files).map((path) => path.split('/').at(-2)));
    expect([...folders].sort()).toEqual([...AVAILABLE_LOCALES].sort());
  });

  describe.each(AVAILABLE_LOCALES)('%s', (locale) => {
    const own = messagesIn(locale);

    it('has exactly the keys of the English one', () => {
      expect([...own.keys()].sort()).toEqual([...english.keys()].sort());
    });

    it('leaves no text empty', () => {
      expect([...own].filter(([, message]) => !message.trim())).toEqual([]);
    });

    it('mentions the number of modules that the curriculum really has', () => {
      const planned = modules.filter(({ lessons }) => lessons.length === 0).length;
      expect(own.get('ui:landing.curriculumTitle')).toContain(String(planned));
      expect(own.get('ui:roadmap.lead')).toContain(String(modules.length));
    });

    it('has valid messages that use the same values as the English ones', () => {
      for (const [key, message] of own) {
        expect(values(parse(message)), key).toEqual(values(parse(english.get(key) ?? '')));
      }
    });

    it('gives every offered programming language a branch of its own (ADR 0022)', () => {
      const missing = [...own].flatMap(([key, message]) =>
        languageBranches(parse(message)).flatMap((branches) =>
          PROGRAMMING_LANGUAGE_IDS.filter((id) => !branches.includes(id)).map(
            (id) => `${key}: ${id}`,
          ),
        ),
      );
      expect(missing).toEqual([]);
    });

    it('never puts the count of a plural right before a value', () => {
      const glued = [...own].filter(([, message]) => countsBeforeValues(parse(message)) > 0);
      expect(glued.map(([key]) => key)).toEqual([]);
    });
  });

  it('counts in Arabic with the singular, the dual and the plural', async () => {
    const i18n = await createI18n();
    await activateLocale(i18n, 'ar');
    const missing = (...open: string[]) =>
      i18n.t('quiz.missing', { count: open.length, numbers: formatList('ar', open) });
    expect(missing('3')).toContain('بقي السؤال 3 دون إجابة');
    expect(missing('2', '3')).toContain('بقي السؤالان 2 و3 دون إجابة');
    expect(missing('2', '3', '5')).toContain('بقيت الأسئلة 2 و3 و5 دون إجابة');
  });
});

// A name that ends in signs, like C# or C++, needs a mark from left to right after it in a text from
// right to left. Without the mark, the page shows the signs before the letter: #C.
describe.each(AVAILABLE_LOCALES.filter((locale) => LOCALES[locale].direction === 'rtl'))(
  'texts from right to left in %s',
  (locale) => {
    it('keep the signs of C# and C++ after their letter, outside the code', () => {
      const content = Object.entries(contentFiles).flatMap(([path, file]) =>
        path.endsWith(`/${locale}.json`) ? textsOf(file) : [],
      );
      const texts = [...messagesIn(locale).values(), ...content];
      const unmarked = texts.filter((text) =>
        /C(?:#|\+\+)(?!\u200E)/.test(text.replaceAll(/`[^`]*`/g, '')),
      );
      expect(content.length).toBeGreaterThan(1000);
      expect(unmarked).toEqual([]);
    });
  },
);

describe('locales', () => {
  it('lists the eight languages of the plan, two of them available', () => {
    expect(Object.keys(LOCALES)).toEqual(['en', 'ar', 'fr', 'de', 'ja', 'zh-CN', 'zh-TW', 'es']);
    expect(AVAILABLE_LOCALES).toEqual(['en', 'ar']);
  });

  it('tells planned languages from unknown ones', () => {
    expect([isLocale('fr'), isAvailableLocale('fr')]).toEqual([true, false]);
    expect([isLocale('toString'), isLocale(undefined)]).toEqual([false, false]);
  });

  it.each([
    [['ar-EG', 'en'], 'ar'],
    [['fr-FR', 'ar'], 'ar'],
    [['de', 'ja'], 'en'],
    [[], 'en'],
  ] as const)('chooses for a browser that prefers %j', (preferred, expected) => {
    expect(negotiateLocale(preferred)).toBe(expected);
  });

  it('writes Arabic numbers with the digits that the code uses', () => {
    expect(new Intl.NumberFormat(formattingLocale('ar')).format(10)).toBe('10');
  });

  it('joins lists the way each language does', () => {
    expect(formatList('en', ['A', 'B', 'C'])).toBe('A, B, and C');
    expect(formatList('ar', ['A', 'B'])).toBe('A وB');
  });
});
