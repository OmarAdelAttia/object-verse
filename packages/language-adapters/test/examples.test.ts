import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PROGRAMMING_LANGUAGE_IDS,
  type ProgrammingLanguageId,
  extractRegion,
  getLanguageAdapter,
  parseAnnotatedSource,
} from '../src/index.ts';

const content = resolve(import.meta.dirname, '../../../content');
/** Node.js runs TypeScript by stripping its types, and JavaScript as it is. */
const interpreters: Readonly<Record<ProgrammingLanguageId, string>> = {
  python: 'python3',
  typescript: process.execPath,
  javascript: process.execPath,
};
const LANGUAGES = PROGRAMMING_LANGUAGE_IDS;

/** The parts of the content files that these tests need. The content tests check their shape. */
interface Manifest {
  readonly class: Readonly<Record<ProgrammingLanguageId, string>>;
  readonly programs: readonly ({ readonly id: string } & Readonly<
    Record<ProgrammingLanguageId, { readonly file: string; readonly output: string[] }>
  >)[];
}
interface LessonCode {
  readonly code: { readonly parts: readonly { readonly id: string }[] };
}

const read = (path: string): string => readFileSync(resolve(content, path), 'utf8');

/** One folder for each lesson. The files beside them, such as `tsconfig.json`, serve all lessons. */
const lessons = readdirSync(resolve(content, 'code-examples'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => name);

describe.each(lessons)('the code of %s', (lesson) => {
  const folder = `code-examples/${lesson}`;
  const manifest = JSON.parse(read(`${folder}/manifest.json`)) as Manifest;
  const { code } = JSON.parse(read(`lessons/${lesson}/en.json`)) as LessonCode;

  // The code view colors one line at a time, so a comment over several lines would show the words
  // of its later lines as code.
  it.each([
    ['typescript', '.ts'],
    ['javascript', '.js'],
  ])('opens and closes every block comment of its %s files on one line', (language, extension) => {
    const files = readdirSync(resolve(content, folder, language)).filter((name) =>
      name.endsWith(extension),
    );
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      read(`${folder}/${language}/${file}`)
        .split('\n')
        .forEach((line, index) => {
          expect(line.split('/*').length, `${file}:${index + 1}`).toBe(line.split('*/').length);
        });
    }
  });

  /** Runs every program shown in the lesson and compares what it prints with the printed answer. */
  describe.each(LANGUAGES)('%s programs', (language) => {
    it.each(manifest.programs.map((program) => [program.id, program[language]] as const))(
      '%s prints the output the lesson claims',
      (_id, { file, output }) => {
        const path = resolve(content, folder, file);
        const result = spawnSync(interpreters[language], [basename(path)], {
          cwd: dirname(path),
          encoding: 'utf8',
          env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', NO_COLOR: '1' },
        });
        expect(result.error, `${interpreters[language]} is required`).toBeUndefined();
        expect(result.stderr).toBe('');
        expect(result.stdout.trimEnd().split('\n')).toEqual(output);
      },
    );

    it.each(manifest.programs.map((program) => [program.id, program[language].file] as const))(
      '%s has a snippet that can be displayed and colored without losing a character',
      (_id, file) => {
        const source = parseAnnotatedSource(read(`${folder}/${file}`));
        const { tokenize } = getLanguageAdapter(language);
        for (const line of extractRegion(source, 'snippet').lines) {
          expect(
            tokenize(line)
              .map(({ text }) => text)
              .join(''),
          ).toBe(line);
        }
      },
    );

    it('marks the parts of the class that the lesson explains, in the same order', () => {
      const { regions } = parseAnnotatedSource(read(`${folder}/${manifest.class[language]}`));
      expect(regions.map(({ name }) => name)).toEqual(code.parts.map(({ id }) => id));
    });
  });
});
