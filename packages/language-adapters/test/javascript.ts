import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const examples = resolve(import.meta.dirname, '../../../content/code-examples');

/**
 * Loads the JavaScript classes of a lesson with the types of its TypeScript classes. The path is
 * computed, so the compiler takes the types from the TypeScript file. The parity tests give both
 * versions the same requests, so a JavaScript class that does not keep those types fails there.
 */
export async function loadJavaScript<Module>(lesson: string, file: string): Promise<Module> {
  const url = pathToFileURL(resolve(examples, lesson, 'javascript', file)).href;
  return (await import(url)) as Module;
}

/**
 * Runs a program as a module beside the JavaScript classes of a lesson, as Node.js runs a file of
 * the lesson: in strict mode, which every module is in.
 */
export function runJavaScript(lesson: string, program: string): SpawnSyncReturns<string> {
  return spawnSync(process.execPath, ['--input-type=module', '--eval', program], {
    cwd: resolve(examples, lesson, 'javascript'),
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1' },
  });
}

/** A contract as both twins of one program write it. */
export interface Contract {
  readonly typescript: readonly string[];
  readonly javascript: readonly string[];
}

/**
 * The contract of a lesson in both forms, for each program whose twins write it. TypeScript writes
 * it as an interface. JavaScript has no interfaces, so its program writes the contract as a comment:
 * in the region `contract`, a line with the name and then one line for each member, indented by
 * three spaces, or in a short program one line, such as `// Bulb, the contract: light(power) says …`.
 * Both lists come back as JavaScript writes a member, such as `water` or `pay(amount)`, so that a
 * test can compare the twins, and see a program in which only one of them writes the contract.
 */
export function contractOf(lesson: string, name: string): Record<string, Contract> {
  const contracts: Record<string, Contract> = {};
  for (const program of programsOf(lesson)) {
    const typescript = interfaceMembers(
      resolve(examples, lesson, 'typescript', `${program}.ts`),
      name,
    );
    const javascript = contractInWords(
      resolve(examples, lesson, 'javascript', `${program}.js`),
      name,
    );
    if (typescript || javascript) {
      contracts[program] = { typescript: typescript ?? [], javascript: javascript ?? [] };
    }
  }
  return contracts;
}

/** The names of the programs of a lesson that exist in both languages. */
function programsOf(lesson: string): string[] {
  const names = (language: string, extension: string) =>
    readdirSync(resolve(examples, lesson, language))
      .filter((file) => file.endsWith(extension))
      .map((file) => file.slice(0, -extension.length));
  const javascript = new Set(names('javascript', '.js'));
  return names('typescript', '.ts')
    .filter((program) => javascript.has(program))
    .sort();
}

function interfaceMembers(file: string, name: string): string[] | undefined {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.ES2023,
    true,
  );
  const declaration = source.statements
    .filter(ts.isInterfaceDeclaration)
    .find((candidate) => candidate.name.text === name);
  return declaration?.members.map((member) => {
    const written = member.name?.getText(source) ?? '';
    if (!ts.isMethodSignature(member)) return written;
    const parameters = member.parameters.map((parameter) => parameter.name.getText(source));
    return `${written}(${parameters.join(', ')})`;
  });
}

const MEMBERS = /^\w+(?:\([^)]*\))?(?:(?:, | and )\w+(?:\([^)]*\))?)*/;

function contractInWords(file: string, name: string): string[] | undefined {
  const lines = readFileSync(file, 'utf8').split('\n');
  const start = lines.indexOf('// @region contract');
  if (start >= 0 && lines[start + 1]?.startsWith(`// ${name}: `)) {
    const end = lines.indexOf('// @end', start);
    return lines
      .slice(start + 2, end)
      .flatMap((line) => /^\/\/ {3}(\w+(?:\([^)]*\))?) /.exec(line)?.slice(1) ?? []);
  }
  const prefix = `// ${name}, the contract: `;
  const line = lines.find((candidate) => candidate.startsWith(prefix));
  return line ? (MEMBERS.exec(line.slice(prefix.length))?.[0] ?? '').split(/, | and /) : undefined;
}
