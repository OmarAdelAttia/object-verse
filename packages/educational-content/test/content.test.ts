import { readFileSync, readdirSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import {
  PROGRAMMING_LANGUAGE_IDS,
  type ProgrammingLanguageId,
} from '@objectverse/language-adapters';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  codeManifestSchema,
  curriculumSchema,
  curriculumTextSchema,
  inLanguage,
  lessonSchema,
  outlineSchema,
  referenceSchema,
  sourceLinks,
  sourcesFor,
  type LessonFile,
  type StepOutline,
} from '../src/index.ts';

const content = resolve(import.meta.dirname, '../../../content');
const readJson = (path: string): unknown =>
  JSON.parse(readFileSync(resolve(content, path), 'utf8'));

const modules = curriculumSchema.parse(readJson('curriculum/modules.json'));
const OUTLINE_FILE = 'outline.json';

/** The claim-to-source table, cut into one part for each lesson, which starts with its title. */
const CLAIMS = readFileSync(resolve(content, '../docs/curriculum/claims-and-sources.md'), 'utf8')
  .split(/^## Lesson [\d.]+: /m)
  .slice(1);
const claimsOf = (title: string): string =>
  CLAIMS.find((part) => part.startsWith(`${title}\n`)) ?? '';
/**
 * A web link of the table, with an optional title. One in angle brackets may contain any parentheses,
 * and one without them pairs of parentheses, as links to the Java API do.
 */
const WEB_LINK = /\]\((?:<(https?:[^>\s]+)>|(https?:(?:[^()\s]|\([^()\s]*\))+))(?:\s+"[^"]*")?\)/g;

/** Every language of the curriculum. English comes first, because it is the original. */
const LOCALES = readdirSync(resolve(content, 'curriculum'))
  .map((file) => basename(file, '.json'))
  .filter((name) => name !== 'modules')
  .sort((a, b) => Number(b === 'en') - Number(a === 'en'));

/** Replaces every human text with its type, leaving structure, ids and answers. */
function skeleton(lesson: LessonFile): unknown {
  const keep = new Set(['id', 'correct', 'concept', 'program', 'sources', 'englishTerm']);
  const reduce = (value: unknown, key = ''): unknown => {
    if (Array.isArray(value)) return value.map((item) => reduce(item, key));
    if (typeof value === 'object' && value !== null) {
      // A text for each language keeps the name of its field, so that `englishTerm` stays compared.
      const field = isByLanguage(value) ? key : null;
      return Object.fromEntries(
        Object.entries(value).map(([name, item]) => [name, reduce(item, field ?? name)]),
      );
    }
    return keep.has(key) ? value : typeof value;
  };
  const { locale: _locale, review: _review, ...rest } = lesson;
  return reduce(rest);
}

const idsOf = (items: readonly { readonly id: string }[]) => items.map(({ id }) => id);

/**
 * The names of the programming languages, and the names that a text for one of them may use
 * besides its own: CPython is the Python that runs the examples, and TypeScript runs as JavaScript.
 */
const LANGUAGE_NAMES = ['C++', 'C#', 'CPython', 'Python', 'TypeScript', 'JavaScript', 'Java'];
const MAY_NAME: Readonly<Record<ProgrammingLanguageId, readonly string[]>> = {
  python: ['Python', 'CPython'],
  typescript: ['TypeScript', 'JavaScript'],
  javascript: ['JavaScript'],
  java: ['Java'],
  csharp: ['C#'],
};
const NAME = new RegExp(
  `(?<![\\w.])(?:${LANGUAGE_NAMES.map((name) => name.replaceAll('+', '\\+')).join('|')})(?![\\w+#])`,
  'g',
);

const LANGUAGE_KEYS = [...PROGRAMMING_LANGUAGE_IDS].sort().join();
const isByLanguage = (value: object): boolean => Object.keys(value).sort().join() === LANGUAGE_KEYS;

/** Every text of a file, with the language it is written for, or `null` if it is true in all. */
function textsOf(
  value: unknown,
  language: ProgrammingLanguageId | null = null,
): [string, ProgrammingLanguageId | null][] {
  if (typeof value === 'string') return [[value, language]];
  if (Array.isArray(value)) return value.flatMap((item) => textsOf(item, language));
  if (typeof value !== 'object' || value === null) return [];
  const isVariant = isByLanguage(value);
  return Object.entries(value).flatMap(([key, item]) =>
    key === 'sources' ? [] : textsOf(item, isVariant ? (key as ProgrammingLanguageId) : language),
  );
}

/** Every object of a file that gives one value for each programming language. */
function variantsOf(value: unknown): object[] {
  if (Array.isArray(value)) return value.flatMap(variantsOf);
  if (typeof value !== 'object' || value === null) return [];
  return [...(isByLanguage(value) ? [value] : []), ...Object.values(value).flatMap(variantsOf)];
}

describe.each(readdirSync(resolve(content, 'lessons')))('the lesson %s', (id) => {
  const outline = outlineSchema.parse(readJson(`lessons/${id}/${OUTLINE_FILE}`));
  const references = z.array(referenceSchema).parse(readJson(`references/${id}.json`));
  const manifest = codeManifestSchema.parse(readJson(`code-examples/${id}/manifest.json`));
  const files = readdirSync(resolve(content, 'lessons', id)).filter(
    (name) => name !== OUTLINE_FILE,
  );
  const lessons = LOCALES.map(
    (locale) => [locale, lessonSchema.parse(readJson(`lessons/${id}/${locale}.json`))] as const,
  );
  const stepOf = <Kind extends StepOutline['kind']>(kind: Kind) =>
    outline.steps.find((step): step is StepOutline & { kind: Kind } => step.kind === kind);

  it('is part of the curriculum and knows its own id', () => {
    expect(modules.flatMap((module) => module.lessons)).toContain(id);
    expect(outline.id).toBe(id);
    expect(new Set(idsOf(outline.steps)).size).toBe(outline.steps.length);
  });

  it('exists in every language of the curriculum and in no other', () => {
    expect(files.sort()).toEqual(LOCALES.map((locale) => `${locale}.json`).sort());
  });

  // The page finds these parts by their kind. The quiz sends learners to the concepts.
  it('has one step of each kind that the page shows in its own way', () => {
    const kinds = outline.steps.map(({ kind }) => kind).filter((kind) => kind !== 'workbench');
    expect(kinds.sort()).toEqual(['code', 'concepts', 'predict', 'quiz', 'replay', 'transfer']);
  });

  it('has the same structure, ids and correct answers in every language', () => {
    const [english, ...translations] = lessons.map(([, lesson]) => skeleton(lesson));
    for (const translation of translations) expect(translation).toEqual(english);
  });

  it('names every source in its part of the claim-to-source table', () => {
    const part = claimsOf(lessons.find(([locale]) => locale === 'en')?.[1].title ?? '');
    expect(part).not.toBe('');
    for (const { id: source, url } of references) expect(part, source).toContain(url);
  });

  // B-68: the other way round. Every page and section that the part links has a source with
  // exactly its address, because the list of sources is what a learner sees.
  it('has a source for every page and section that its part of the table links', () => {
    const part = claimsOf(lessons.find(([locale]) => locale === 'en')?.[1].title ?? '');
    const urls = new Set(references.map(({ url }) => url));
    const links = [...part.matchAll(WEB_LINK)].map((link) => link[1] ?? link[2] ?? '');
    // The pattern reads every link to the web, so none escapes the check.
    expect(links).toHaveLength(part.split(/\]\(<?https?:/).length - 1);
    expect(links.length).toBeGreaterThan(0);
    for (const url of links) expect(urls.has(url), url).toBe(true);
    // Number, claim, place, source, check and review. A `|` inside a cell is escaped.
    for (const row of part.split('\n').filter((line) => /^\| \d+ \|/.test(line))) {
      const cells = row.split(/(?<!\\)\|/).slice(1, -1);
      expect(cells, row.slice(0, 40)).toHaveLength(6);
      // A row that rests on the source of a claim of another lesson links that source as well, so
      // that the check above finds it among the sources of this lesson. Claim 13 of lesson 6.1
      // named it in words only, and lesson 6.1 lacked it.
      if (/\bsources? of claims? [^|]*\bof lesson \d/i.test(cells[3] ?? '')) {
        expect(cells[3], row.slice(0, 40)).toMatch(/\]\(<?https?:/);
      }
    }
  });

  // ADR 0025: a cited source is shown where it is cited, so only one that no concept cites says
  // which learners need it.
  it('names languages only for a source that no concept cites, each once and not all', () => {
    const cited = lessons.flatMap(([, lesson]) =>
      PROGRAMMING_LANGUAGE_IDS.flatMap((language) =>
        inLanguage(lesson, language).concepts.flatMap(({ sources }) => sources),
      ),
    );
    for (const { id: source, languages } of references) {
      if (!languages) continue;
      expect(cited, source).not.toContain(source);
      expect(new Set(languages).size, source).toBe(languages.length);
      expect(languages.length, source).toBeLessThan(PROGRAMMING_LANGUAGE_IDS.length);
    }
  });

  // The list at the end of the concepts names each link by its page and its section, and no two
  // links that a learner sees there may share a name (WCAG 2.4.4).
  it('gives each link to a source that a learner of one language sees a name of its own', () => {
    const concepts = lessons.find(([locale]) => locale === 'en')?.[1].concepts ?? [];
    for (const language of PROGRAMMING_LANGUAGE_IDS) {
      const names = sourceLinks(sourcesFor(concepts, references, language)).map(({ name }) => name);
      expect(names.length, language).toBeGreaterThan(0);
      expect(new Set(names).size, `${language}: ${names.join(' | ')}`).toBe(names.length);
    }
  });

  describe.each(lessons)('in %s', (locale, lesson) => {
    it('declares its own id and locale', () => {
      expect([lesson.id, lesson.locale]).toEqual([id, locale]);
    });

    it('has the same title as in the curriculum', () => {
      const texts = curriculumTextSchema.parse(readJson(`curriculum/${locale}.json`));
      const titles = Object.values(texts).flatMap((text) => Object.entries(text.lessons ?? {}));
      expect(titles).toContainEqual([id, lesson.title]);
    });

    it('has texts for exactly the steps, tasks and questions of the outline', () => {
      expect(Object.keys(lesson.steps)).toEqual(idsOf(outline.steps));
      for (const step of outline.steps) {
        const tasks = idsOf(lesson.steps[step.id]?.tasks ?? []);
        expect(tasks, step.id).toEqual('tasks' in step ? step.tasks : []);
      }
      expect(idsOf(lesson.transfer.parts)).toEqual(stepOf('transfer')?.questions);
    });

    it('cites only sources whose passage was opened and confirmed', () => {
      const confirmed = references.filter(({ check }) => check === 'confirmed');
      const cited = PROGRAMMING_LANGUAGE_IDS.flatMap((language) =>
        inLanguage(lesson, language).concepts.flatMap(({ sources }) => sources),
      );
      expect(idsOf(confirmed)).toEqual(expect.arrayContaining(cited));
    });

    // ADR 0022: a learner reads the language that they chose, and nothing that holds for another.
    it('names a programming language only in a text written for that language', () => {
      for (const [text, language] of textsOf(lesson)) {
        const allowed = language ? MAY_NAME[language] : [];
        for (const [name] of text.matchAll(NAME)) expect(allowed, text).toContain(name);
      }
    });

    it('gives a text for each programming language only where the languages differ', () => {
      for (const variants of variantsOf(lesson)) {
        const distinct = new Set(Object.values(variants).map((variant) => JSON.stringify(variant)));
        expect(distinct.size, JSON.stringify(variants)).toBeGreaterThan(1);
      }
    });

    it('asks about concepts it teaches', () => {
      const taught = idsOf(lesson.concepts);
      expect(taught).toEqual(expect.arrayContaining(lesson.quiz.map(({ concept }) => concept)));
    });

    it('shows only programs that the tests run', () => {
      const { example, pitfall } = lesson.code;
      const shown = [example, pitfall.wrong, pitfall.right, lesson.transfer, ...lesson.quiz];
      expect(idsOf(manifest.programs)).toEqual(
        expect.arrayContaining(shown.flatMap(({ program }) => program ?? [])),
      );
    });

    it('uses balanced inline markup', () => {
      const texts: string[] = [];
      JSON.stringify(lesson, (_key, value: unknown) => {
        if (typeof value === 'string') texts.push(value);
        return value;
      });
      for (const text of texts) {
        expect(text.split('**').length % 2, text).toBe(1);
        expect(text.split('`').length % 2, text).toBe(1);
      }
    });

    it('does not claim a human review that has not happened', () => {
      expect(lesson.review.content).not.toBe('human-reviewed');
      expect(lesson.review.translation).not.toBe('human-reviewed');
    });
  });
});

describe('the curriculum', () => {
  it('has 19 modules with unique ids and known prerequisites', () => {
    const ids = idsOf(modules);
    expect(ids).toHaveLength(19);
    expect(new Set(ids).size).toBe(19);
    for (const { requires } of modules) {
      for (const requirement of requires) expect(ids).toContain(requirement);
    }
  });

  it('has no circular prerequisites', () => {
    const requirements = new Map(modules.map(({ id, requires }) => [id, requires]));
    const visit = (id: string, path: readonly string[]): void => {
      expect(path, `cycle through ${id}`).not.toContain(id);
      for (const next of requirements.get(id) ?? []) visit(next, [...path, id]);
    };
    for (const { id } of modules) visit(id, []);
  });

  it('names only lessons that exist, each of them once', () => {
    const named = modules.flatMap(({ lessons }) => lessons);
    expect([...named].sort()).toEqual(readdirSync(resolve(content, 'lessons')).sort());
  });

  it.each(LOCALES)('names every module and every lesson in %s', (locale) => {
    const texts = curriculumTextSchema.parse(readJson(`curriculum/${locale}.json`));
    expect(Object.keys(texts).sort()).toEqual(idsOf(modules).sort());
    for (const { id, lessons } of modules) {
      expect(Object.keys(texts[id]?.lessons ?? {}), id).toEqual(lessons);
    }
  });
});
