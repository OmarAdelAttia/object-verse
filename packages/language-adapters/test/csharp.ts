import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { expect } from 'vitest';

const examples = resolve(import.meta.dirname, '../../../content/code-examples');
/** The runners of the parity tests, the classes that they share, and the tool that watches. */
const runners = resolve(import.meta.dirname, 'csharp');
const SHARED = ['Watch.cs', 'Lines.cs'];

/**
 * How long a test or a hook that compiles may take. The compiler is a program of .NET that starts
 * anew for every file, which takes about half a second, and more on a busy computer.
 */
export const CSHARP_TIMEOUT = 60_000;

const MISSING = 'the .NET SDK 10 is required to verify the C# examples';

/**
 * The compiler of C# as a new console project of .NET 10 sets it up: C# 14 and nullable reference
 * types. Every warning, of every warning wave, is an error (ADR 0028), and the messages are in
 * English, whatever the language of the computer, because the lessons quote them. There is no
 * project and no package: the compiler of the SDK reads the files and the reference assemblies of
 * .NET itself, so nothing is downloaded.
 */
export const CSC = [
  '-nologo',
  '-noconfig',
  '-preferreduilang:en-US',
  '-langversion:14',
  '-nullable:enable',
];
const STRICT = ['-warn:9999', '-warnaserror+'];

/**
 * The `using` directives that a console project of the SDK adds by itself (implicit usings), so
 * that the programs of the lessons are complete as a learner would write them in such a project.
 */
const IMPLICIT_USINGS = [
  'System',
  'System.Collections.Generic',
  'System.IO',
  'System.Linq',
  'System.Net.Http',
  'System.Threading',
  'System.Threading.Tasks',
];

interface Sdk {
  /** The compiler, `csc.dll`, which `dotnet exec` runs. */
  readonly csc: string;
  /** The folder of the compiler, which also holds the libraries of Roslyn. */
  readonly roslyn: string;
  /** A response file with the reference assemblies of .NET and the implicit usings. */
  readonly options: string;
  /** The version of the runtime of .NET 10 that runs the programs. */
  readonly runtime: string;
}

let found: Sdk | undefined;

/**
 * A folder that every test file of every run shares, named after a hash of what it holds. Each test
 * file loads this module anew, so a folder of its own would be made again for every file, and
 * nothing would remove it. `fill` writes the files into a new folder, which takes the shared name
 * only when it is complete, so no test sees half of it. If another test file was faster, its folder
 * stays and the new one goes. The folder knows its final path before it moves there.
 */
function sharedFolder(prefix: string, key: string, fill: (fresh: string, final: string) => void) {
  const hash = createHash('sha256').update(key).digest('hex').slice(0, 16);
  const final = join(tmpdir(), `${prefix}${hash}`);
  if (existsSync(final)) return final;
  const fresh = mkdtempSync(join(tmpdir(), `${prefix}new-`));
  fill(fresh, final);
  try {
    renameSync(fresh, final);
  } catch (error) {
    rmSync(fresh, { recursive: true, force: true });
    if (!existsSync(final)) throw error;
  }
  return final;
}

/** Finds the newest SDK of .NET 10 that `dotnet` knows, its compiler and its reference assemblies. */
export function findSdk(): Sdk {
  if (found) return found;
  const sdks = spawnSync('dotnet', ['--list-sdks'], { encoding: 'utf8' });
  expect(sdks.error, MISSING).toBeUndefined();
  // A line such as `10.0.405 [/usr/share/dotnet/sdk]`.
  const [, version = '', folder = ''] =
    sdks.stdout
      .split(/\r?\n/)
      .map((line) => /^(10\.\S+) \[(.+)\]$/.exec(line))
      .filter((match) => match !== null)
      .at(-1) ?? [];
  expect(version, `${MISSING}, but dotnet lists: ${sdks.stdout}`).not.toBe('');
  const root = dirname(folder);
  const runtime = spawnSync('dotnet', ['--list-runtimes'], { encoding: 'utf8' })
    .stdout.split(/\r?\n/)
    .map((line) => /^Microsoft\.NETCore\.App (10\.\S+) /.exec(line)?.[1])
    .filter((entry) => entry !== undefined)
    .at(-1);
  expect(runtime, MISSING).toBeDefined();
  const packs = join(root, 'packs', 'Microsoft.NETCore.App.Ref');
  const pack = readdirSync(packs)
    .filter((name) => name.startsWith('10.'))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .at(-1);
  expect(pack, MISSING).toBeDefined();
  const references = join(packs, pack ?? '', 'ref', 'net10.0');
  const roslyn = join(folder, version, 'Roslyn', 'bincore');
  const usings = IMPLICIT_USINGS.map((name) => `global using ${name};\n`).join('');
  const assemblies = readdirSync(references)
    .filter((name) => name.endsWith('.dll'))
    .map((name) => `"-reference:${join(references, name)}"`);
  const work = sharedFolder(
    'objectverse-csharp-sdk-',
    [usings, ...assemblies].join('\n'),
    (fresh, final) => {
      writeFileSync(join(fresh, 'GlobalUsings.cs'), usings);
      const lines = [...assemblies, `"${join(final, 'GlobalUsings.cs')}"`];
      writeFileSync(join(fresh, 'references.rsp'), lines.join('\n'));
    },
  );
  const options = join(work, 'references.rsp');
  found = { csc: join(roslyn, 'csc.dll'), roslyn, options, runtime: runtime ?? '' };
  return found;
}

/** Runs the compiler with the options of the lessons and the given ones. */
function csc(options: readonly string[], strict = true): SpawnSyncReturns<string> {
  const sdk = findSdk();
  const result = spawnSync(
    'dotnet',
    ['exec', sdk.csc, ...CSC, ...(strict ? STRICT : []), `@${sdk.options}`, ...options],
    { encoding: 'utf8' },
  );
  expect(result.error, MISSING).toBeUndefined();
  return result;
}

/** A diagnostic of the compiler, such as `Car.cs(4,10): error CS1061: …`. */
const DIAGNOSTIC = /^(.*)\((\d+),\d+\): (error|warning) (CS\d+): (.*)$/;

/** An error or a warning of the compiler: its file, its line, counted from one, its code and text. */
export interface CSharpDiagnostic {
  readonly file: string;
  readonly line: number;
  readonly severity: 'error' | 'warning';
  readonly code: string;
  readonly message: string;
}

/** The diagnostics in the output of the compiler, which writes them on its standard output. */
export function diagnosticsOf(output: string): CSharpDiagnostic[] {
  return output.split(/\r?\n/).flatMap((line) => {
    const match = DIAGNOSTIC.exec(line.trim());
    if (!match) return [];
    const [, file = '', number = '0', severity, code = '', message = ''] = match;
    return [
      {
        file,
        line: Number(number),
        severity: severity === 'warning' ? 'warning' : 'error',
        code,
        message,
      },
    ];
  });
}

/**
 * The message of the compiler as a lesson shows it: each error as `error CS1061: …`, without the
 * file and the position, which belong to the whole file and not to the part that the lesson shows.
 */
export function compilerMessage(errors: readonly CSharpDiagnostic[]): string[] {
  return errors.map(({ code, message }) => `error ${code}: ${message}`);
}

/**
 * The C# files of a lesson in its folders, such as `Vehicles/Truck.cs`: the classes that the
 * lesson explains, which every program of the lesson may use. The files beside the folders are the
 * programs, each with its own statements.
 */
export function classFilesOf(lesson: string): string[] {
  const folder = resolve(examples, lesson, 'csharp');
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .map((name) => name.split('\\').join('/'))
    .filter((name) => name.endsWith('.cs') && name.includes('/'))
    .sort()
    .map((name) => join(folder, name));
}

/** A program of .NET 10, which `dotnet` runs with the runtime that the SDK brought. */
function writeRuntimeConfig(assembly: string): void {
  const config = {
    runtimeOptions: {
      tfm: 'net10.0',
      framework: { name: 'Microsoft.NETCore.App', version: findSdk().runtime },
    },
  };
  writeFileSync(assembly.replace(/\.dll$/, '.runtimeconfig.json'), JSON.stringify(config));
}

/** Runs a compiled program with a text on its standard input and the arguments for `Main`. */
export function runAssembly(
  assembly: string,
  input = '',
  args: readonly string[] = [],
): SpawnSyncReturns<string> {
  const result = spawnSync('dotnet', [assembly, ...args], {
    input,
    encoding: 'utf8',
    env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1' },
  });
  expect(result.error, MISSING).toBeUndefined();
  return result;
}

export interface CompiledProgram {
  readonly errors: readonly CSharpDiagnostic[];
  /** The warnings, which a strict compilation turns into errors. */
  readonly warnings: readonly CSharpDiagnostic[];
  /** Runs the program, which the compiler has to have accepted. */
  run(): SpawnSyncReturns<string>;
}

/**
 * Compiles a program with the classes of its lesson into a new folder, as a console project of the
 * SDK would, and returns the errors and the warnings of the compiler. The caller removes the folder
 * with `removeCSharp`, from `folder`.
 */
export function compileCSharp(
  lesson: string,
  program: string,
  { strict = true, folder = mkdtempSync(join(tmpdir(), 'objectverse-csharp-')) } = {},
): CompiledProgram & { readonly folder: string } {
  const assembly = join(
    folder,
    `${lesson}-${Date.now()}-${Math.random().toString(36).slice(2)}.dll`,
  );
  const result = csc(['-target:exe', `-out:${assembly}`, ...classFilesOf(lesson), program], strict);
  const diagnostics = diagnosticsOf(result.stdout);
  const errors = diagnostics.filter(({ severity }) => severity === 'error');
  expect(result.status, result.stdout).toBe(errors.length > 0 ? 1 : 0);
  if (errors.length === 0) writeRuntimeConfig(assembly);
  return {
    folder,
    errors,
    warnings: diagnostics.filter(({ severity }) => severity === 'warning'),
    run() {
      expect(errors, 'only a program that the compiler accepts can run').toEqual([]);
      return runAssembly(assembly);
    },
  };
}

/**
 * Compiles the statements of the code panel as the top-level statements of one file beside the
 * classes of a lesson, as a learner would write what the code panel shows, after the `using`
 * directives. Line 1 of the file is the first directive.
 */
export function compileProgram(
  lesson: string,
  lines: readonly string[],
  options: { readonly strict?: boolean } = {},
): CompiledProgram & { readonly folder: string } {
  const folder = mkdtempSync(join(tmpdir(), 'objectverse-csharp-'));
  const program = join(folder, 'CodePanel.cs');
  writeFileSync(program, `${lines.join('\n')}\n`);
  return compileCSharp(lesson, program, { ...options, folder });
}

/** The lines of a program: its `using` directives, then its statements, each on its own line. */
export function csharpProgram(usings: readonly string[], statements: readonly string[]): string[] {
  return [...usings.map((name) => `using ${name};`), ...statements];
}

/** The error that a line of a program announces in its comment, such as `CS1061`, with its words. */
export function announcedError(line: string | undefined): { code: string; text: string } {
  const [, code, text] = /\/\/ error (CS\d+): (.+)$/.exec(line ?? '') ?? [];
  if (!code || !text) throw new Error(`The line announces no error: ${line ?? 'none'}`);
  return { code, text };
}

export function removeCSharp(folder: string): void {
  if (folder) rmSync(folder, { recursive: true, force: true });
}

/**
 * The tool that writes the reports of `Watch` into copies of the files of a lesson. It is built once
 * for its source and the compiler, about 30 MB with the libraries of Roslyn, and then shared.
 */
function instrumentTool(): string {
  const { roslyn } = findSdk();
  const source = join(runners, 'Instrument.cs');
  const libraries = ['Microsoft.CodeAnalysis.dll', 'Microsoft.CodeAnalysis.CSharp.dll'];
  const key = [roslyn, ...CSC, ...STRICT, readFileSync(source, 'utf8')].join('\n');
  const folder = sharedFolder('objectverse-csharp-instrument-', key, (fresh) => {
    const assembly = join(fresh, 'Instrument.dll');
    const result = csc([
      '-target:exe',
      `-out:${assembly}`,
      ...libraries.map((name) => `-reference:${join(roslyn, name)}`),
      source,
    ]);
    expect(result.stdout.trim(), 'the tool that watches compiles').toBe('');
    expect(result.status).toBe(0);
    // The libraries of Roslyn beside the tool, where .NET looks for them.
    for (const name of libraries) copyFileSync(join(roslyn, name), join(fresh, name));
    writeRuntimeConfig(assembly);
  });
  return join(folder, 'Instrument.dll');
}

/** What a runner watches: the methods by name, every one with `*`, and the constructors or not. */
export interface Watched {
  readonly methods?: readonly string[] | '*';
  readonly constructors?: boolean;
}

/**
 * Compiles the classes of a lesson, and the program files whose types a runner uses, with the
 * reports of `Watch` written into copies of them, together with the runner and the classes that
 * the runners share. Returns the compiled runner, which `runScenarios` runs. The caller removes its
 * folder with `removeCSharp(dirname(runner))`.
 */
export function compileRunner(
  lesson: string,
  programs: readonly string[],
  runner: string,
  { methods = [], constructors = false }: Watched = {},
): string {
  const folder = mkdtempSync(join(tmpdir(), 'objectverse-csharp-runner-'));
  const sources = join(folder, 'watched');
  mkdirSync(sources);
  const files = [
    ...classFilesOf(lesson),
    ...programs.map((name) => resolve(examples, lesson, 'csharp', name)),
  ];
  const listed = methods === '*' ? '*' : methods.length > 0 ? methods.join(',') : '-';
  const written = runAssembly(instrumentTool(), '', [
    sources,
    listed,
    constructors ? 'yes' : 'no',
    ...files,
  ]);
  expect(written.stderr).toBe('');
  expect(written.status).toBe(0);
  const assembly = join(folder, `${runner}.dll`);
  const watched = readdirSync(sources).map((name) => join(sources, name));
  const support = [...SHARED, `${runner}.cs`].map((name) => join(runners, name));
  const result = csc([
    '-target:exe',
    `-main:${runner}`,
    `-out:${assembly}`,
    ...watched,
    ...support,
  ]);
  expect(result.stdout.trim(), `the runner ${runner} compiles`).toBe('');
  expect(result.status).toBe(0);
  writeRuntimeConfig(assembly);
  return assembly;
}

/** The line before each scenario, in the requests and in the answers of a runner. */
const NEXT_SCENARIO = '---';

/**
 * Gives a runner the scenarios, each a list of requests of one line, and returns the lines that it
 * wrote for each scenario, one for each request. The arguments go to its method `Main`.
 */
export function runScenarios(
  runner: string,
  scenarios: readonly (readonly string[])[],
  args: readonly string[] = [],
): string[][] {
  const input = scenarios.flatMap((requests) => [NEXT_SCENARIO, ...requests]);
  const result = runAssembly(runner, input.map((line) => `${line}\n`).join(''), args);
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
