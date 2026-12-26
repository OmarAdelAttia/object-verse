import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  PROGRAMMING_LANGUAGE_IDS,
  type ProgrammingLanguageId,
  extractRegion,
  getLanguageAdapter,
  parseAnnotatedSource,
} from '../src/index.ts';
import { JAVAC, expectCompiled } from './java.ts';

const content = resolve(import.meta.dirname, '../../../content');
/** Node.js runs TypeScript by stripping its types, and JavaScript as it is. Java is compiled first. */
const interpreters: Readonly<Record<Exclude<ProgrammingLanguageId, 'java'>, string>> = {
  python: 'python3',
  typescript: process.execPath,
  javascript: process.execPath,
};
const LANGUAGES = PROGRAMMING_LANGUAGE_IDS;
const EXTENSIONS: Readonly<Record<ProgrammingLanguageId, string>> = {
  python: '.py',
  typescript: '.ts',
  javascript: '.js',
  java: '.java',
};

/** The first line of an error, such as `WriteRefused.java:7: error: …`. */
const DIAGNOSTIC = /^[\w/]+\.java:\d+: (error: .*)$/;

/**
 * The message of the compiler as a lesson shows it: for each error its first line without the file
 * and the line number, which belong to the whole file and not to the part that the lesson shows,
 * then the lines that explain it. The line of code that javac repeats, the caret below it and the
 * count at the end are left out.
 */
function compilerMessage(stderr: string): string[] {
  const message: string[] = [];
  let repeated = 0;
  for (const line of stderr.trimEnd().split('\n')) {
    const error = DIAGNOSTIC.exec(line)?.[1];
    if (repeated > 0) repeated -= 1;
    else if (error) {
      message.push(error);
      repeated = 2;
    } else if (!/^\d+ errors?$/.test(line)) message.push(line);
  }
  return message;
}

/** The parts of the content files that these tests need. The content tests check their shape. */
interface ProgramFile {
  readonly file: string;
  readonly output?: string[];
  readonly compilerError?: string[];
}
interface Manifest {
  readonly class: Readonly<Record<ProgrammingLanguageId, string | readonly string[]>>;
  readonly programs: readonly ({ readonly id: string } & Readonly<
    Record<ProgrammingLanguageId, ProgramFile>
  >)[];
}
interface LessonCode {
  readonly code: { readonly parts: readonly { readonly id: string }[] };
}

const read = (path: string): string => readFileSync(resolve(content, path), 'utf8');

/** The files of a language in a lesson, with the folders of the packages of Java. */
const filesOf = (folder: string, language: ProgrammingLanguageId): string[] =>
  readdirSync(resolve(content, folder, language), { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith(EXTENSIONS[language]))
    .map((name) => name.split('\\').join('/'))
    .sort();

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
  it.each(['typescript', 'javascript', 'java'] as const)(
    'opens and closes every block comment of its %s files on one line',
    (language) => {
      const files = filesOf(folder, language);
      expect(files.length).toBeGreaterThan(0);
      for (const file of files) {
        read(`${folder}/${language}/${file}`)
          .split('\n')
          .forEach((line, index) => {
            expect(line.split('/*').length, `${file}:${index + 1}`).toBe(line.split('*/').length);
          });
      }
    },
  );

  /**
   * Compiles the classes and the programs of the lesson together, as a learner would, except the
   * programs that the compiler has to refuse, and runs each program from the classes it made.
   */
  describe('Java programs, compiled with every warning as an error', () => {
    const java = resolve(content, folder, 'java');
    const refused = new Set(
      manifest.programs.flatMap(({ java: program }) =>
        program.compilerError ? [program.file] : [],
      ),
    );
    let classes = '';
    beforeAll(() => {
      classes = mkdtempSync(join(tmpdir(), 'objectverse-java-'));
      const sources = filesOf(folder, 'java').filter((file) => !refused.has(`java/${file}`));
      const result = spawnSync('javac', [...JAVAC, '-d', classes, ...sources], {
        cwd: java,
        encoding: 'utf8',
      });
      expectCompiled(result);
    });
    afterAll(() => {
      rmSync(classes, { recursive: true, force: true });
    });

    it.each(manifest.programs.map((program) => [program.id, program.java] as const))(
      '%s prints the output the lesson claims, or the compiler refuses it as the lesson says',
      (_id, { file, output, compilerError }) => {
        const name = basename(file, '.java');
        if (compilerError) {
          const result = spawnSync(
            'javac',
            [...JAVAC, '-cp', classes, '-d', join(classes, 'refused'), basename(file)],
            { cwd: java, encoding: 'utf8' },
          );
          expect(result.status).toBe(1);
          expect(compilerMessage(result.stderr)).toEqual(compilerError);
          return;
        }
        const result = spawnSync('java', ['-cp', classes, name], {
          cwd: java,
          encoding: 'utf8',
        });
        expect(result.stderr).toBe('');
        expect(result.stdout.trimEnd().split('\n')).toEqual(output);
      },
    );
  });

  /** Runs every program shown in the lesson and compares what it prints with the printed answer. */
  describe.each(['python', 'typescript', 'javascript'] as const)('%s programs', (language) => {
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
  });

  describe.each(LANGUAGES)('%s code', (language) => {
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
      const regions = [manifest.class[language]]
        .flat()
        .flatMap((file) => parseAnnotatedSource(read(`${folder}/${file}`)).regions);
      expect(regions.map(({ name }) => name)).toEqual(code.parts.map(({ id }) => id));
    });
  });
});
