/**
 * Prints how complete each language is, as a Markdown table, and fails when a language that
 * visitors can choose is incomplete. Whether a person has reviewed a translation is a separate
 * column, because a complete translation can still be a wrong one.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { DEFAULT_LOCALE, LOCALES, isAvailableLocale } from '../apps/web/src/i18n/locales.ts';
import type { Lesson } from '../packages/educational-content/src/lesson-schema.ts';

const DICTIONARY_BUDGET_KIB = 60;

const root = resolve(import.meta.dirname, '..');
const localesPath = resolve(root, 'apps/web/src/locales');
const lessons = readdirSync(resolve(root, 'content/lessons'));
const dictionaries = readdirSync(resolve(localesPath, DEFAULT_LOCALE));
const lessonPath = (lesson: string, locale: string) =>
  resolve(root, `content/lessons/${lesson}/${locale}.json`);

type Dictionary = Readonly<{ [key: string]: string | Dictionary }>;

const keysOf = (dictionary: Dictionary, prefix = ''): string[] =>
  Object.entries(dictionary).flatMap(([key, value]) =>
    typeof value === 'string' ? `${prefix}${key}` : keysOf(value, `${prefix}${key}.`),
  );

const readJson = (path: string): unknown =>
  existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
/** Every dictionary of a language: the interface, and the words that belong to one lesson. */
const readDictionaries = (locale: string): Dictionary =>
  Object.fromEntries(
    dictionaries.map((name) => [
      name.replace('.json', ''),
      (readJson(resolve(localesPath, locale, name)) ?? {}) as Dictionary,
    ]),
  );
const readLesson = (lesson: string, locale: string) =>
  readJson(lessonPath(lesson, locale)) as Lesson | null;

const expected = keysOf(readDictionaries(DEFAULT_LOCALE));
const problems: string[] = [];

const rows = Object.entries(LOCALES).map(([locale, { name, status }]) => {
  const dictionary = readDictionaries(locale);
  const keys = new Set(keysOf(dictionary));
  const missing = expected.filter((key) => !keys.has(key));
  const translated = lessons.flatMap((lesson) => readLesson(lesson, locale) ?? []);
  const size = keys.size > 0 ? gzipSync(JSON.stringify(dictionary)).length / 1024 : 0;

  if (isAvailableLocale(locale)) {
    if (missing.length > 0) problems.push(`${locale} has no text for: ${missing.join(', ')}`);
    if (translated.length < lessons.length) problems.push(`${locale} does not have every lesson`);
    if (size > DICTIONARY_BUDGET_KIB) problems.push(`The ${locale} dictionary is too large`);
  }

  return [
    `${name} (${locale})`,
    status,
    `${expected.length - missing.length}/${expected.length}`,
    `${translated.length}/${lessons.length}`,
    size > 0 ? `${size.toFixed(1)} KiB` : '–',
    [...new Set(translated.map(({ review }) => review.translation))].join(', ') || '–',
  ];
});

const table = [
  ['Language', 'Status', 'Interface texts', 'Lessons', 'Dictionary (gzip)', 'Translation review'],
  Array.from({ length: 6 }, () => '---'),
  ...rows,
];
console.log(table.map((cells) => `| ${cells.join(' | ')} |`).join('\n'));

if (problems.length > 0) {
  console.error(`\n${problems.join('\n')}`);
  process.exitCode = 1;
}
