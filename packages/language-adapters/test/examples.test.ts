import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  PROGRAMMING_LANGUAGE_IDS,
  type CodeNames,
  type ProgrammingLanguageId,
  extractRegion,
  getLanguageAdapter,
  parseAnnotatedSource,
  spellCode,
} from '../src/index.ts';
import * as cs from './csharp.ts';
import { JAVAC, expectCompiled } from './java.ts';

const content = resolve(import.meta.dirname, '../../../content');
/**
 * Node.js runs TypeScript by stripping its types, and JavaScript as it is. Java and C# are compiled
 * first.
 */
const interpreters: Readonly<Record<Exclude<ProgrammingLanguageId, 'java' | 'csharp'>, string>> = {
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
  csharp: '.cs',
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
  readonly names: CodeNames;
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

/** A text varies by language where it has one variant for each language (ADR 0022). */
const VARIANT_KEYS = [...LANGUAGES].sort().join();

/** The texts of a lesson that all languages share, in every locale, without their variants. */
function sharedTexts(lesson: string): string[] {
  const texts: string[] = [];
  const walk = (node: unknown): void => {
    if (typeof node === 'string') texts.push(node);
    else if (Array.isArray(node)) node.forEach(walk);
    else if (typeof node === 'object' && node !== null) {
      if (Object.keys(node).sort().join() === VARIANT_KEYS) return;
      Object.values(node).forEach(walk);
    }
  };
  for (const locale of ['en', 'ar']) walk(JSON.parse(read(`lessons/${lesson}/${locale}.json`)));
  return texts;
}

/** A text of a lesson by its path, with the language that a variant is written for. */
interface PlacedText {
  readonly path: string;
  readonly text: string;
  readonly language: ProgrammingLanguageId | undefined;
}

/** Fields that hold ids, sources or an English term in every locale, not sentences of the lesson. */
const NOT_SENTENCES = /\/(?:id|program|concept|correct|locale|englishTerm)$|\/(?:sources|review)\//;

/** The sentences of a lesson in one locale, variants included. */
function sentencesOf(lesson: string, locale: string): PlacedText[] {
  const texts: PlacedText[] = [];
  const walk = (node: unknown, path: string, language?: ProgrammingLanguageId): void => {
    if (typeof node === 'string') {
      if (!NOT_SENTENCES.test(path)) texts.push({ path, text: node, language });
    } else if (Array.isArray(node)) {
      node.forEach((child, index) => walk(child, `${path}/${index}`, language));
    } else if (typeof node === 'object' && node !== null) {
      const variant = Object.keys(node).sort().join() === VARIANT_KEYS;
      for (const [key, child] of Object.entries(node)) {
        walk(child, `${path}/${key}`, variant ? (key as ProgrammingLanguageId) : language);
      }
    }
  };
  walk(JSON.parse(read(`lessons/${lesson}/${locale}.json`)), '');
  return texts;
}

/** The words of a text that stand between backticks, or with `outside`, outside them. */
const wordsIn = (text: string, outside = false): string[] =>
  (outside
    ? text.replace(/`[^`]*`/g, ' ')
    : [...text.matchAll(/`([^`]+)`/g)].map(([, code = '']) => code).join(' ')
  ).match(/[A-Za-z_]\w*/g) ?? [];

/** A name that code reaches through an object or calls, as `pay` in `payment.pay(bill)`. */
const REACHED = /\.([A-Za-z_]\w*)|\b([A-Za-z_]\w*)(?=\()/g;

/** One folder for each lesson. The files beside them, such as `tsconfig.json`, serve all lessons. */
const lessons = readdirSync(resolve(content, 'code-examples'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => name);

/** The words of the code of lessons in one language. */
const wordsOf = (language: ProgrammingLanguageId, ...ofLessons: string[]): Set<string> =>
  new Set(
    ofLessons.flatMap((lesson) =>
      filesOf(`code-examples/${lesson}`, language).flatMap(
        (file) => read(`code-examples/${lesson}/${language}/${file}`).match(/[A-Za-z_]\w*/g) ?? [],
      ),
    ),
  );

describe.each(lessons)('the code of %s', (lesson) => {
  const folder = `code-examples/${lesson}`;
  const manifest = JSON.parse(read(`${folder}/manifest.json`)) as Manifest;
  const { code } = JSON.parse(read(`lessons/${lesson}/en.json`)) as LessonCode;

  // The code view colors one line at a time, so a comment over several lines would show the words
  // of its later lines as code.
  it.each(['typescript', 'javascript', 'java', 'csharp'] as const)(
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

  /**
   * Compiles each C# program with the classes of the lesson, as a console project of .NET 10 does,
   * with every warning as an error (ADR 0028), and runs it. A program that the compiler has to
   * refuse is compiled too, and its errors are the ones that the lesson shows.
   */
  describe('C# programs, compiled with every warning as an error', () => {
    it.each(manifest.programs.map((program) => [program.id, program.csharp] as const))(
      '%s prints the output the lesson claims, or the compiler refuses it as the lesson says',
      (_id, { file, output, compilerError }) => {
        const compiled = cs.compileCSharp(lesson, resolve(content, folder, file));
        try {
          if (compilerError) {
            expect(cs.compilerMessage(compiled.errors)).toEqual(compilerError);
            return;
          }
          const result = compiled.run();
          expect(result.stderr).toBe('');
          expect(result.stdout.trimEnd().split('\n')).toEqual(output);
        } finally {
          cs.removeCSharp(compiled.folder);
        }
      },
      cs.CSHARP_TIMEOUT,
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

  /**
   * A text that all languages share writes code as TypeScript does, and the page spells the names
   * of the manifest for the chosen language (ADR 0027). These tests ask the code of each language
   * whether it writes the names as the page spells them.
   */
  describe.each(LANGUAGES)('names in the shared texts, in %s', (language) => {
    const adapter = getLanguageAdapter(language);
    const words = wordsOf(language, lesson);

    // A lesson may name a class of another lesson, as lesson 7.1 names `PaymentMethod` of 6.1.
    it('are written in its code or in that of another lesson as the page spells them', () => {
      const everywhere = wordsOf(language, ...lessons);
      for (const name of manifest.names.members) {
        expect(everywhere, name).toContain(adapter.member(name));
      }
      for (const name of manifest.names.interfaces) {
        expect(everywhere, name).toContain(adapter.interfaceName(name));
      }
    });

    it('reach only what its code writes', () => {
      for (const text of sharedTexts(lesson)) {
        for (const [, code = ''] of text.matchAll(/`([^`]+)`/g)) {
          const spelled = spellCode(code, adapter, manifest.names).replace(/"[^"]*"/g, '""');
          for (const [, member, called] of spelled.matchAll(REACHED)) {
            expect(words, `${member ?? called ?? ''} in ${text}`).toContain(member ?? called);
          }
        }
      }
    });
  });

  /**
   * The page spells only code (ADR 0027), so a name of the manifest written as a word stays as it is
   * in every language, such as pay in a sentence about the `Pay` of C#. An Arabic sentence writes
   * code in Latin letters, so there every such word is a name. English writes the same names as
   * code as Arabic does, which also finds a name that English writes as a word.
   */
  describe('names of its manifest in the sentences of the lesson', () => {
    const spellings = (languages: readonly ProgrammingLanguageId[]): Set<string> =>
      new Set(
        languages.flatMap((language) => {
          const adapter = getLanguageAdapter(language);
          return [
            ...manifest.names.members.map((name) => adapter.member(name)),
            ...manifest.names.interfaces.map((name) => adapter.interfaceName(name)),
          ];
        }),
      );
    const everySpelling = spellings(LANGUAGES);

    it('are code in every Arabic sentence', () => {
      for (const { path, text, language } of sentencesOf(lesson, 'ar')) {
        const names = language ? spellings([language]) : everySpelling;
        const words = wordsIn(text, true).filter((word) => names.has(word));
        expect(words, `${path}: ${text}`).toEqual([]);
      }
    });

    it('are the same code in English as in Arabic', () => {
      const named = (text: string) =>
        wordsIn(text)
          .filter((word) => everySpelling.has(word))
          .sort();
      const arabic = new Map(sentencesOf(lesson, 'ar').map(({ path, text }) => [path, text]));
      for (const { path, text } of sentencesOf(lesson, 'en')) {
        expect(named(arabic.get(path) ?? ''), `${path}: ${text}`).toEqual(named(text));
      }
    });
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

/**
 * The laboratory of lesson 6.1 adds a radio station to the playlist with the line that `addCode` in
 * `PlayerLab.tsx` writes. The playlist that the program declares has to take that line in every
 * language: an array of C# has no `Add`, and the list of Java's `List.of` refuses `add` while the
 * program runs. The test writes the line before the loop, as the laboratory adds the station before
 * the learner presses Play, and the program plays the station a second time.
 */
describe.each(LANGUAGES)('the radio station that lesson 6.1 adds, in %s', (language) => {
  it(
    'joins the playlist of the program, which plays it too',
    () => {
      const { syntax } = getLanguageAdapter(language);
      const added = `${syntax.append('playlist', syntax.construct('Radio', ''))}${syntax.statementEnd}`;
      const manifest = JSON.parse(read('code-examples/polymorphism/manifest.json')) as Manifest;
      const player = manifest.programs.find(({ id }) => id === 'player')?.[language];
      if (!player?.output) throw new Error('Lesson 6.1 has a program player that prints');
      const lines = read(`code-examples/polymorphism/${player.file}`).split('\n');
      const loop = lines.findIndex((line) => /^\s*(?:for|foreach)\b/.test(line));
      expect(loop).toBeGreaterThan(0);
      lines.splice(loop, 0, `${/^\s*/.exec(lines[loop] ?? '')?.[0] ?? ''}${added}`);
      const folder = mkdtempSync(join(tmpdir(), 'objectverse-radio-'));
      try {
        const program = join(folder, basename(player.file));
        writeFileSync(program, lines.join('\n'));
        const result = runAdded(language, program);
        expect(result.stderr).toBe('');
        expect(result.stdout.trimEnd().split('\n')).toEqual([
          ...player.output,
          'joins the live broadcast',
        ]);
      } finally {
        rmSync(folder, { recursive: true, force: true });
      }
    },
    cs.CSHARP_TIMEOUT,
  );
});

/** Compiles a program of lesson 6.1 as its own test does, and runs it. */
function runAdded(
  language: ProgrammingLanguageId,
  program: string,
): { readonly stdout: string; readonly stderr: string } {
  const folder = dirname(program);
  if (language === 'csharp') return cs.compileCSharp('polymorphism', program, { folder }).run();
  if (language === 'java') {
    const compiled = spawnSync('javac', [...JAVAC, '-d', folder, basename(program)], {
      cwd: folder,
      encoding: 'utf8',
    });
    expectCompiled(compiled);
    return spawnSync('java', ['-cp', folder, basename(program, '.java')], {
      cwd: folder,
      encoding: 'utf8',
    });
  }
  return spawnSync(interpreters[language], [basename(program)], {
    cwd: folder,
    encoding: 'utf8',
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', NO_COLOR: '1' },
  });
}
