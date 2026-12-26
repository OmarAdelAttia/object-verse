import type { CodeManifest } from '@objectverse/educational-content';
import {
  extractRegion,
  parseAnnotatedSource,
  type AnnotatedSource,
  type ProgrammingLanguageId,
} from '@objectverse/language-adapters';

export interface Program {
  readonly source: AnnotatedSource;
  /** What the program printed when the tests ran it. */
  readonly output: readonly string[];
}

export interface ClassFile {
  readonly fileName: string;
  readonly source: AnnotatedSource;
}

/** The code of a lesson in one programming language. The test suite runs the very same files. */
export interface LanguageCode {
  /** The class that the lesson explains part by part. */
  readonly classFile: ClassFile;
  readonly program: (id: string) => Program;
}

/**
 * The code of one lesson. A language arrives only when it is asked for, so a lesson does not
 * download the code of the languages that the learner did not choose.
 */
export interface CodeExamples {
  /** Fetches the class and the programs of a language once. A failed attempt can be repeated. */
  readonly load: (language: ProgrammingLanguageId) => Promise<LanguageCode>;
  /** The code of a language that has arrived, or `undefined`. */
  readonly loaded: (language: ProgrammingLanguageId) => LanguageCode | undefined;
}

/** The text of each file of one language, by its path in the folder of the lesson. */
export type CodeFiles = Readonly<Record<string, string>>;

/** Fetches every file of one language at once. */
export type CodeFilesLoader = () => Promise<{ readonly default: CodeFiles }>;

export function createCodeExamples(
  manifest: CodeManifest,
  languages: Readonly<Record<ProgrammingLanguageId, CodeFilesLoader>>,
): CodeExamples {
  const arrived = new Map<ProgrammingLanguageId, LanguageCode>();
  const pending = new Map<ProgrammingLanguageId, Promise<LanguageCode>>();

  const fetchLanguage = async (language: ProgrammingLanguageId): Promise<LanguageCode> => {
    const { default: files } = await languages[language]();
    const read = (file: string): AnnotatedSource => {
      const text = files[file];
      if (text === undefined) throw new Error(`Missing code example ${file}`);
      return parseAnnotatedSource(text);
    };
    const classPath = manifest.class[language];
    const classFile = {
      fileName: classPath.slice(classPath.lastIndexOf('/') + 1),
      source: read(classPath),
    };
    // Every program is read now, so that a missing file shows when the language arrives.
    const programs = new Map(
      manifest.programs.map(({ id, [language]: { file, output } }): [string, Program] => [
        id,
        { source: extractRegion(read(file), 'snippet'), output },
      ]),
    );
    const code: LanguageCode = {
      classFile,
      program: (id) => {
        const program = programs.get(id);
        if (!program) throw new Error(`Unknown program "${id}"`);
        return program;
      },
    };
    arrived.set(language, code);
    return code;
  };

  return {
    load: (language) => {
      const known = pending.get(language);
      if (known) return known;
      const attempt = fetchLanguage(language);
      pending.set(language, attempt);
      // Forgets a failed attempt, so that the next call fetches again.
      attempt.catch(() => pending.delete(language));
      return attempt;
    },
    loaded: (language) => arrived.get(language),
  };
}
