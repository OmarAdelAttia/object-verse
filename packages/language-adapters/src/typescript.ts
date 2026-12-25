import type { Literal } from '@objectverse/simulation-engine';
import type { LanguageAdapter, LanguageSyntax } from './language-adapter.ts';
import { tokenizeLine, type Grammar } from './tokenizer.ts';

const grammar: Grammar = {
  // A line comment, or a block comment up to its end. The view colors one line at a time, so a
  // block comment that is not closed on its line ends there, and the programs close each on its line.
  comment: /\/\/.*|\/\*.*?(?:\*\/|$)/y,
  keywords: new Set(
    'catch class const constructor else export extends for from function get if implements import instanceof interface let new of override private protected readonly return set static throw try type void while'.split(
      ' ',
    ),
  ),
  // `super` names the base class as `this` names the object, so both look alike.
  constants: new Set(['true', 'false', 'null', 'undefined', 'this', 'super']),
};

const camelCase = (name: string): string =>
  name.replace(/-(\w)/g, (_match, letter: string) => letter.toUpperCase());

const literal = (value: Literal): string =>
  typeof value === 'string' ? JSON.stringify(value) : String(value);

const list = (values: readonly Literal[]): string => values.map(literal).join(', ');

/** Objects by their names, one by one or as one array, followed by the values. */
const args = (values: readonly Literal[], objects?: readonly string[], asList = false): string => {
  const names = (objects ?? []).map(camelCase);
  const given = asList && objects ? [`[${names.join(', ')}]`] : names;
  return [...given, list(values)].filter(Boolean).join(', ');
};

/** A `#` makes a member private, and JavaScript enforces it when the program runs. */
const syntax: LanguageSyntax = {
  statementEnd: ';',
  nothing: 'null',
  privateMember: (identifier) => `#${identifier}`,
  construct: (type, args) => `new ${type}(${args})`,
  declare: (name, value) => `const ${name} = ${value}`,
  classHeader: (type, base) => (base ? `class ${type} extends ${base} {` : `class ${type} {`),
  extendsClause: (_type, base) => `extends ${base}`,
  constructorHeader: (parameters) => `constructor(${parameters})`,
  superCall: (args) => `super(${args})`,
  // With noImplicitOverride, which the examples use, the compiler requires the word.
  overriding: (signature) => `override ${signature}`,
  append: (list, item) => `${list}.push(${item})`,
};

export const typescriptAdapter: LanguageAdapter = {
  id: 'typescript',
  displayName: 'TypeScript',
  identifier: camelCase,
  literal,
  syntax,
  write(statement) {
    const name = camelCase(statement.name);
    switch (statement.kind) {
      case 'create': {
        const object = `new ${statement.type}(${args(statement.values, statement.objects, true)})`;
        return statement.isAssignment ? `${name} = ${object};` : `const ${name} = ${object};`;
      }
      case 'call': {
        const line = `${name}.${camelCase(statement.method)}(${args(statement.values, statement.objects)});`;
        // The type of the object has no such method, so the compiler stops the program.
        return statement.isMissing ? `${line} // error TS2339: property does not exist` : line;
      }
      case 'alias': {
        const other = camelCase(statement.sameAs);
        return statement.isAssignment ? `${name} = ${other};` : `const ${name} = ${other};`;
      }
      case 'assign': {
        const line = `${name}.${camelCase(statement.field)} = ${literal(statement.value)};`;
        // A getter without a setter makes the property read-only, so the compiler stops the program.
        return statement.isReadOnly ? `${line} // error TS2540: read-only property` : line;
      }
      // JavaScript has no statement that destroys an object, so none is invented here.
      case 'forget':
        return `// ${name} is not used from here on`;
      case 'release':
        return `${name} = null;`;
      // A name that points to nothing yet needs a type that allows it, and must not be constant.
      case 'empty':
        return `let ${name}: ${statement.type} | null = null;`;
      case 'function':
        return `${name}(${[...statement.objects.map(camelCase), list(statement.values)].filter(Boolean).join(', ')});`;
    }
  },
  tokenize: (line) => tokenizeLine(line, grammar),
};
