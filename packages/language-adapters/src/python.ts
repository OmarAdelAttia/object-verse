import type { Literal } from '@objectverse/simulation-engine';
import type { LanguageAdapter } from './language-adapter.ts';
import { tokenizeLine, type Grammar } from './tokenizer.ts';

const grammar: Grammar = {
  comment: /#.*/y,
  keywords: new Set(
    'and as class def del elif else except for from if import in is not or pass raise return try while with'.split(
      ' ',
    ),
  ),
  constants: new Set(['True', 'False', 'None', 'self']),
};

const snakeCase = (name: string): string =>
  name
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replaceAll('-', '_')
    .toLowerCase();

const literal = (value: Literal): string => {
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  return typeof value === 'string' ? JSON.stringify(value) : String(value);
};

const list = (values: readonly Literal[]): string => values.map(literal).join(', ');

/** Objects by their names, one by one or as one list, followed by the values. */
const args = (values: readonly Literal[], objects?: readonly string[], asList = false): string => {
  const names = (objects ?? []).map(snakeCase);
  const given = asList && objects ? [`[${names.join(', ')}]`] : names;
  return [...given, list(values)].filter(Boolean).join(', ');
};

export const pythonAdapter: LanguageAdapter = {
  id: 'python',
  displayName: 'Python',
  identifier: snakeCase,
  literal,
  write(statement) {
    const name = snakeCase(statement.name);
    switch (statement.kind) {
      case 'create':
        return `${name} = ${statement.type}(${args(statement.values, statement.objects, true)})`;
      case 'call': {
        const line = `${name}.${snakeCase(statement.method)}(${args(statement.values, statement.objects)})`;
        // Python looks the method up when the line runs, and stops the program there.
        return statement.isMissing ? `${line}  # raises AttributeError` : line;
      }
      case 'alias':
        return `${name} = ${snakeCase(statement.sameAs)}`;
      case 'assign': {
        const line = `${name}.${snakeCase(statement.field)} = ${literal(statement.value)}`;
        // Python lets the program try. The property without a setter stops it while it runs.
        return statement.isReadOnly ? `${line}  # raises AttributeError` : line;
      }
      case 'forget':
        return `del ${name}`;
      case 'release':
      case 'empty':
        return `${name} = None`;
      case 'function':
        return `${name}(${[...statement.objects.map(snakeCase), list(statement.values)].filter(Boolean).join(', ')})`;
    }
  },
  tokenize: (line) => tokenizeLine(line, grammar),
};
