import type { CodeManifest } from '@objectverse/educational-content';
import {
  extractRegion,
  parseAnnotatedSource,
  type AnnotatedSource,
  type CodeNames,
  type ProgrammingLanguageId,
} from '@objectverse/language-adapters';

export interface Program {
  readonly source: AnnotatedSource;
  /** What the program printed when the tests ran it, or what the compiler said when it refused it. */
  readonly output: readonly string[];
  /** The compiler refuses the program, as the lesson shows on purpose (ADR 0026). */
  readonly isRefused: boolean;
}

export interface ClassFile {
  readonly fileName: string;
  readonly source: AnnotatedSource;
}

/** The code of a lesson in one programming language. The test suite runs the very same files. */
export interface LanguageCode {
  /** The class that the lesson explains part by part: one file, or in Java one for each class. */
  readonly classFiles: readonly [ClassFile, ...ClassFile[]];
  readonly program: (id: string) => Program;
}

/** The file of the class that holds a marked part, or the first file without such a part. */
export function classFileWith(code: LanguageCode, region: string | null | undefined): ClassFile {
  const holds = ({ source }: ClassFile) => source.regions.some(({ name }) => name === region);
  return code.classFiles.find(holds) ?? code.classFiles[0];
}

/**
 * The code of one lesson. A language arrives only when it is asked for, so a lesson does not
 * download the code of the languages that the learner did not choose.
 */
export interface CodeExamples {
  /** The names that the texts of the lesson write as code and that languages spell apart. */
  readonly names: CodeNames;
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
    const classFile = (path: string): ClassFile => ({
      fileName: path.slice(path.lastIndexOf('/') + 1),
      source: read(path),
    });
    const paths = manifest.class[language];
    const [first, ...others] = (typeof paths === 'string' ? [paths] : paths).map(classFile);
    if (!first) throw new Error(`The manifest names no class in ${language}`);
    const classFiles: LanguageCode['classFiles'] = [first, ...others];
    // Every program is read now, so that a missing file shows when the language arrives.
    const programs = new Map(
      manifest.programs.map(({ id, [language]: program }): [string, Program] => [
        id,
        {
          source: extractRegion(read(program.file), 'snippet'),
          ...('compilerError' in program
            ? { output: program.compilerError, isRefused: true }
            : { output: program.output, isRefused: false }),
        },
      ]),
    );
    const code: LanguageCode = {
      classFiles,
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
    names: manifest.names,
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
