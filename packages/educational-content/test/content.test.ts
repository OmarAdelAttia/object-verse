import { readFileSync, readdirSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  codeManifestSchema,
  curriculumSchema,
  curriculumTextSchema,
  lessonSchema,
  outlineSchema,
  referenceSchema,
  type Lesson,
  type StepOutline,
} from '../src/index.ts';

const content = resolve(import.meta.dirname, '../../../content');
const readJson = (path: string): unknown =>
  JSON.parse(readFileSync(resolve(content, path), 'utf8'));

const modules = curriculumSchema.parse(readJson('curriculum/modules.json'));
const OUTLINE_FILE = 'outline.json';

/** Every language of the curriculum. English comes first, because it is the original. */
const LOCALES = readdirSync(resolve(content, 'curriculum'))
  .map((file) => basename(file, '.json'))
  .filter((name) => name !== 'modules')
  .sort((a, b) => Number(b === 'en') - Number(a === 'en'));

/** Replaces every human text with its type, leaving structure, ids and answers. */
function skeleton(lesson: Lesson): unknown {
  const keep = new Set(['id', 'correct', 'concept', 'program', 'sources', 'englishTerm']);
  const reduce = (value: unknown, key = ''): unknown => {
    if (Array.isArray(value)) return value.map((item) => reduce(item, key));
    if (typeof value === 'object' && value !== null) {
      return Object.fromEntries(
        Object.entries(value).map(([name, item]) => [name, reduce(item, name)]),
      );
    }
    return keep.has(key) ? value : typeof value;
  };
  const { locale: _locale, review: _review, ...rest } = lesson;
  return reduce(rest);
}

const idsOf = (items: readonly { readonly id: string }[]) => items.map(({ id }) => id);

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
      const cited = lesson.concepts.flatMap(({ sources }) => sources);
      expect(idsOf(confirmed)).toEqual(expect.arrayContaining(cited));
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
