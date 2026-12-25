import type { Literal } from '@objectverse/simulation-engine';
import type { LanguageAdapter } from './language-adapter.ts';
import { tokenizeLine, type Grammar } from './tokenizer.ts';

const grammar: Grammar = {
  comment: /\/\/.*/y,
  keywords: new Set(
    'catch class const constructor else export for from get if implements import interface let new private readonly return set static throw try while'.split(
      ' ',
    ),
  ),
  constants: new Set(['true', 'false', 'null', 'undefined', 'this']),
};

const camelCase = (name: string): string =>
  name.replace(/-(\w)/g, (_match, letter: string) => letter.toUpperCase());

const literal = (value: Literal): string =>
  typeof value === 'string' ? JSON.stringify(value) : String(value);

const list = (values: readonly Literal[]): string => values.map(literal).join(', ');

export const typescriptAdapter: LanguageAdapter = {
  id: 'typescript',
  displayName: 'TypeScript',
  identifier: camelCase,
  literal,
  write(statement) {
    const name = camelCase(statement.name);
    switch (statement.kind) {
      case 'create':
        return `const ${name} = new ${statement.type}(${list(statement.values)});`;
      case 'call': {
        const line = `${name}.${camelCase(statement.method)}(${list(statement.values)});`;
        // The type of the object has no such method, so the compiler stops the program.
        return statement.isMissing ? `${line} // error TS2339: property does not exist` : line;
      }
      case 'alias':
        return `const ${name} = ${camelCase(statement.sameAs)};`;
      case 'assign': {
        const line = `${name}.${camelCase(statement.field)} = ${literal(statement.value)};`;
        // A getter without a setter makes the property read-only, so the compiler stops the program.
        return statement.isReadOnly ? `${line} // error TS2540: read-only property` : line;
      }
      // JavaScript has no statement that destroys an object, so none is invented here.
      case 'forget':
        return `// ${name} is not used from here on`;
      case 'function':
        return `${name}(${[...statement.objects.map(camelCase), list(statement.values)].filter(Boolean).join(', ')});`;
    }
  },
  tokenize: (line) => tokenizeLine(line, grammar),
};
