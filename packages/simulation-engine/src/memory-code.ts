import { NAMES, READINGS, type MemoryCommand, type MemoryStep } from './memory.ts';
import type { ExecutedCode, Statement } from './statement.ts';

/** Both names exist from the start and lead to nothing, so that each can be assigned later. */
export const MEMORY_OPENING: readonly Statement[] = NAMES.map((name): Statement => ({
  kind: 'empty',
  name,
  type: 'Sample',
}));

/**
 * The statement of a request, as the code panel and the buttons write it. Making a sample runs the
 * constructor of `Sample`, and a second name only points the name where the other one leads. The
 * return of `measure` is no statement of the program: the function ends, and its frame with it.
 */
export function memoryStatement(command: MemoryCommand): Statement | null {
  switch (command.type) {
    case 'create':
      return { kind: 'create', name: command.name, type: 'Sample', values: [], isAssignment: true };
    case 'alias':
      return { kind: 'alias', name: command.name, sameAs: command.sameAs, isAssignment: true };
    case 'release':
      return { kind: 'release', name: command.name };
    case 'add':
      return { kind: 'call', name: command.name, method: 'add', values: [READINGS[command.name]] };
    case 'call':
      return { kind: 'function', name: 'measure', objects: [command.name], values: [] };
    case 'return':
      return null;
  }
}

/** The marked part of the code that a request runs when it changes something. */
const REGION: Readonly<Partial<Record<MemoryCommand['type'], string>>> = {
  create: 'sample',
  add: 'add',
  call: 'measure',
};

/**
 * The program behind a recorded step. Pointing a name somewhere runs no method, and requests that
 * the program refuses write no line, because the page offers none of them.
 */
export function memoryCode({ command, outcome }: MemoryStep): ExecutedCode {
  if (!command || !outcome) return { statements: MEMORY_OPENING, region: null };
  if (outcome.status === 'refused') return { statements: [], region: null };
  const statement = memoryStatement(command);
  return { statements: statement ? [statement] : [], region: REGION[command.type] ?? null };
}
