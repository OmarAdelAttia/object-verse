import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { expect } from 'vitest';

const examples = resolve(import.meta.dirname, '../../../content/code-examples');
/** The runners of the parity tests, and the classes that they share. */
const runners = resolve(import.meta.dirname, 'java');
const SHARED = ['Watch.java', 'Lines.java'];

/**
 * The compiler of Java turns every warning into an error (ADR 0022), and writes its messages in
 * English, whatever the language of the computer, because the lessons quote them.
 */
export const JAVAC = ['-J-Duser.language=en', '-J-Duser.country=US', '-Xlint:all', '-Werror'];

/**
 * How long a test or a hook that compiles may take. The compiler and every program start a Java
 * Virtual Machine of their own, which takes a second or more on a busy computer.
 */
export const JAVA_TIMEOUT = 60_000;

/** The line before each scenario, in the requests and in the answers of a runner. */
const NEXT_SCENARIO = '---';

/** The first line of an error of the compiler, such as `CodePanel.java:4: error: cannot find symbol`. */
const ERROR = /^[\w/]+\.java:(\d+): error: (.*)$/;

const MISSING = 'the JDK 25 is required to verify the Java examples';

/**
 * Fails when the compiler is missing or refused what it compiled. A JDK older than 25 refuses the
 * compact source files of the lessons with messages of its own, so then its version is named too.
 * It is asked only after a failure, because every question starts a Java Virtual Machine.
 */
export function expectCompiled(result: SpawnSyncReturns<string>): void {
  expect(result.error, MISSING).toBeUndefined();
  if (result.stderr === '' && result.status === 0) return;
  const version = spawnSync('javac', ['-version'], { encoding: 'utf8' }).stdout.trim();
  const note = /^javac 25(\.|$)/.test(version) ? result.stderr : `${MISSING}, not ${version}`;
  expect(result.stderr, note).toBe('');
  expect(result.status, note).toBe(0);
}

/**
 * Compiles files of a lesson, each one a program or the folder of a package, with the runners of a
 * parity test and the classes that the runners share, into a new folder, and returns that folder.
 * The caller removes it with `removeJava`.
 */
export function compileJava(
  lesson: string,
  files: readonly string[],
  lessonRunners: readonly string[],
): string {
  const folder = resolve(examples, lesson, 'java');
  const sources = files.flatMap((file) => {
    const path = resolve(folder, file);
    if (!statSync(path).isDirectory()) return [path];
    return readdirSync(path)
      .filter((name) => name.endsWith('.java'))
      .sort()
      .map((name) => join(path, name));
  });
  const classes = mkdtempSync(join(tmpdir(), 'objectverse-java-'));
  const support = [...SHARED, ...lessonRunners].map((name) => join(runners, name));
  const result = spawnSync('javac', [...JAVAC, '-d', classes, ...sources, ...support], {
    encoding: 'utf8',
  });
  expectCompiled(result);
  return classes;
}

export function removeJava(classes: string): void {
  if (classes) rmSync(classes, { recursive: true, force: true });
}

/**
 * Runs the class `name` from the folders of compiled classes, with a text on its standard input and
 * the arguments for its method `main`.
 */
export function runJava(
  classPath: readonly string[],
  name: string,
  input = '',
  args: readonly string[] = [],
): SpawnSyncReturns<string> {
  const encoding = ['-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8'];
  const result = spawnSync('java', [...encoding, '-cp', classPath.join(delimiter), name, ...args], {
    input,
    encoding: 'utf8',
  });
  expect(result.error, MISSING).toBeUndefined();
  return result;
}

/**
 * Gives a runner the scenarios, each a list of requests of one line, and returns the lines that it
 * wrote for each scenario, one for each request. The arguments go to its method `main`.
 */
export function runScenarios(
  classes: string,
  runner: string,
  scenarios: readonly (readonly string[])[],
  args: readonly string[] = [],
): string[][] {
  const input = scenarios.flatMap((requests) => [NEXT_SCENARIO, ...requests]);
  const result = runJava([classes], runner, input.map((line) => `${line}\n`).join(''), args);
  expect(result.stderr).toBe('');
  expect(result.status).toBe(0);
  const lines = result.stdout.split(/\r?\n/);
  // Every answer ends with a line break, so the text ends with an empty line.
  expect(lines.pop()).toBe('');
  const answers: string[][] = [];
  for (const line of lines) {
    if (line === NEXT_SCENARIO) answers.push([]);
    else if (answers.length === 0) throw new Error(`The runner wrote before a scenario: ${line}`);
    else answers.at(-1)?.push(line);
  }
  return answers;
}

/** An error of the compiler: its line in the program, counted from one, and its first line. */
export interface JavaError {
  readonly line: number;
  readonly message: string;
}

export interface CompiledProgram {
  readonly errors: readonly JavaError[];
  /** Runs the program, which the compiler has to have accepted. */
  run(): SpawnSyncReturns<string>;
}

/**
 * Compiles a program as one compact source file beside the classes of a lesson, as a learner would
 * write what the code panel shows, and returns the errors of the compiler.
 */
export function compileProgram(classes: string, lines: readonly string[]): CompiledProgram {
  const folder = mkdtempSync(join(classes, 'program-'));
  writeFileSync(join(folder, 'CodePanel.java'), `${lines.join('\n')}\n`);
  const result = spawnSync('javac', [...JAVAC, '-cp', classes, '-d', folder, 'CodePanel.java'], {
    cwd: folder,
    encoding: 'utf8',
  });
  expect(result.error, MISSING).toBeUndefined();
  const errors = result.stderr.split(/\r?\n/).flatMap((line) => {
    const match = ERROR.exec(line);
    return match ? [{ line: Number(match[1]), message: match[2] ?? '' }] : [];
  });
  // A warning is an error too, but without a line of its own, so it fails here.
  expect(result.status, result.stderr).toBe(errors.length > 0 ? 1 : 0);
  return {
    errors,
    run() {
      expect(errors, 'only a program that the compiler accepts can run').toEqual([]);
      return runJava([classes, folder], 'CodePanel');
    },
  };
}

/** The error that a line of a program announces in its comment, such as `cannot find symbol`. */
export function announcedError(line: string | undefined): string {
  const announced = /\/\/ error: (.+)$/.exec(line ?? '')?.[1];
  if (!announced) throw new Error(`The line announces no error: ${line ?? 'none'}`);
  return announced;
}

/**
 * The lines of a compact source file: the imports, then the statements in the method `main`, each
 * on its own line, so that a test knows the line of each statement.
 */
export function javaProgram(imports: readonly string[], statements: readonly string[]): string[] {
  return [
    ...imports.map((name) => `import ${name};`),
    'void main() {',
    ...statements.map((line) => `    ${line}`),
    '}',
  ];
}
