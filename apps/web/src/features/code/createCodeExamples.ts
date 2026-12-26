import type { CodeManifest } from '@objectverse/educational-content';
import {
  PROGRAMMING_LANGUAGE_IDS,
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

/** The code of one lesson. The test suite runs the very same files. */
export interface CodeExamples {
  /** The class that the lesson explains part by part. */
  readonly classFile: (language: ProgrammingLanguageId) => ClassFile;
  readonly program: (id: string, language: ProgrammingLanguageId) => Program;
}

/** `files` holds the text of every example, by any path that ends like the one in the manifest. */
export function createCodeExamples(
  manifest: CodeManifest,
  files: Readonly<Record<string, string>>,
): CodeExamples {
  const read = (file: string): AnnotatedSource => {
    const text = Object.entries(files).find(([path]) => path.endsWith(`/${file}`))?.[1];
    if (text === undefined) throw new Error(`Missing code example ${file}`);
    return parseAnnotatedSource(text);
  };
  const readClass = (file: string): ClassFile => ({
    fileName: file.slice(file.lastIndexOf('/') + 1),
    source: read(file),
  });
  const classFiles = Object.fromEntries(
    PROGRAMMING_LANGUAGE_IDS.map((language) => [language, readClass(manifest.class[language])]),
  ) as Readonly<Record<ProgrammingLanguageId, ClassFile>>;

  return {
    classFile: (language) => classFiles[language],
    program: (id, language) => {
      const program = manifest.programs.find((candidate) => candidate.id === id);
      if (!program) throw new Error(`Unknown program "${id}"`);
      const { file, output } = program[language];
      return { source: extractRegion(read(file), 'snippet'), output };
    },
  };
}
