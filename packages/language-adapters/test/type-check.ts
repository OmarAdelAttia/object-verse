import { resolve } from 'node:path';
import ts from 'typescript';

export interface CompilerError {
  /** Zero-based. */
  readonly line: number;
  readonly code: number;
}

/**
 * Type-checks one program as if it were a file in `folder`, next to the classes of a lesson, with
 * the strict rules. The program never runs, so the parity tests can ask what the compiler says
 * about a line that the code panel shows.
 */
export function typeCheck(source: string, folder: string): CompilerError[] {
  const file = resolve(folder, 'code-panel.ts');
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2023,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowImportingTsExtensions: true,
    lib: ['lib.es2023.d.ts'],
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const fileExists = host.fileExists.bind(host);
  const getSourceFile = host.getSourceFile.bind(host);
  host.fileExists = (name) => name === file || fileExists(name);
  host.getSourceFile = (name, version, ...rest) =>
    name === file
      ? ts.createSourceFile(name, source, version)
      : getSourceFile(name, version, ...rest);
  const program = ts.createProgram({ rootNames: [file], options, host });
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => ({
    line: diagnostic.file?.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line ?? -1,
    code: diagnostic.code,
  }));
}
