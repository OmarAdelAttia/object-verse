import type { Literal, Statement } from '@objectverse/simulation-engine';
import type { LanguageAdapter, LanguageSyntax } from './language-adapter.ts';
import { tokenizeLine, type Grammar } from './tokenizer.ts';

/**
 * The words of JavaScript that the programs use. TypeScript keeps every one of them and adds the
 * words of its types. Strict mode reserves some of those in JavaScript too, such as `interface`, but
 * gives them no meaning, and the programs never write them, so they stay plain here.
 */
export const JAVASCRIPT_KEYWORDS: readonly string[] =
  'catch class const constructor else export extends for from function get if import instanceof let new of return set static throw try void while'.split(
    ' ',
  );

/** `super` names the base class as `this` names the object, so both look alike. */
export const JAVASCRIPT_CONSTANTS: readonly string[] = [
  'true',
  'false',
  'null',
  'undefined',
  'this',
  'super',
];

/**
 * A line comment, or a block comment up to its end. The view colors one line at a time, so a block
 * comment that is not closed on its line ends there, and the programs close each on its line.
 */
export const LINE_OR_BLOCK_COMMENT = /\/\/.*|\/\*.*?(?:\*\/|$)/y;

const grammar: Grammar = {
  comment: LINE_OR_BLOCK_COMMENT,
  keywords: new Set(JAVASCRIPT_KEYWORDS),
  constants: new Set(JAVASCRIPT_CONSTANTS),
};

export const camelCase = (name: string): string =>
  name.replace(/-(\w)/g, (_match, letter: string) => letter.toUpperCase());

/** A `#` makes a member private, and JavaScript enforces it when the program runs. */
export const privateName = (name: string): string => `#${camelCase(name)}`;

export const literal = (value: Literal): string =>
  typeof value === 'string' ? JSON.stringify(value) : String(value);

const list = (values: readonly Literal[]): string => values.map(literal).join(', ');

/** Objects by their names, one by one or as one array, followed by the values. */
const args = (values: readonly Literal[], objects?: readonly string[], asList = false): string => {
  const names = (objects ?? []).map(camelCase);
  const given = asList && objects ? [`[${names.join(', ')}]`] : names;
  return [...given, list(values)].filter(Boolean).join(', ');
};

/** What TypeScript writes differently from JavaScript in the shared statements. */
export interface Dialect {
  /** The comment after a call of a method that the object does not offer. */
  readonly missingMethod: string;
  /** The comment after a write to a property that has a getter and no setter. */
  readonly readOnlyWrite: string;
  /** Declares a name that refers to no object yet. */
  readonly empty: (name: string, type: string) => string;
}

/** Writes a statement in JavaScript, or in TypeScript, which differs only in its dialect. */
export const writeIn =
  (dialect: Dialect) =>
  (statement: Statement): string => {
    const name = camelCase(statement.name);
    switch (statement.kind) {
      case 'create': {
        const object = `new ${statement.type}(${args(statement.values, statement.objects, true)})`;
        return statement.isAssignment ? `${name} = ${object};` : `const ${name} = ${object};`;
      }
      case 'call': {
        const line = `${name}.${camelCase(statement.method)}(${args(statement.values, statement.objects)});`;
        return statement.isMissing ? `${line} ${dialect.missingMethod}` : line;
      }
      case 'alias': {
        const other = camelCase(statement.sameAs);
        return statement.isAssignment ? `${name} = ${other};` : `const ${name} = ${other};`;
      }
      case 'assign': {
        const line = `${name}.${camelCase(statement.field)} = ${literal(statement.value)};`;
        return statement.isReadOnly ? `${line} ${dialect.readOnlyWrite}` : line;
      }
      // JavaScript has no statement that destroys an object, so none is invented here.
      case 'forget':
        return `// ${name} is not used from here on`;
      case 'release':
        return `${name} = null;`;
      case 'empty':
        return dialect.empty(name, statement.type);
      case 'function':
        return `${name}(${[...statement.objects.map(camelCase), list(statement.values)].filter(Boolean).join(', ')});`;
    }
  };

export const javascriptSyntax: LanguageSyntax = {
  statementEnd: ';',
  nothing: 'null',
  construct: (type, args) => `new ${type}(${args})`,
  declare: (name, _type, value) => `const ${name} = ${value}`,
  // JavaScript writes no types. A picture names one as TypeScript and Python annotate it.
  typedName: (name, type) => `${name}: ${type}`,
  classHeader: (type, base) => (base ? `class ${type} extends ${base} {` : `class ${type} {`),
  extendsClause: (_type, base) => `extends ${base}`,
  constructorHeader: (_type, parameters) =>
    `constructor(${parameters.map(({ name }) => name).join(', ')})`,
  superCall: (args) => `super(${args})`,
  superWord: 'super',
  // JavaScript has no word for it: a method with the same name replaces the inherited one.
  overriding: (signature) => signature,
  overridable: (signature) => signature,
  append: (list, item) => `${list}.push(${item})`,
};

/**
 * The programs are modules, which run in strict mode. There a call of a missing method and a write
 * to a property without a setter both throw a `TypeError` when the line runs. Nothing checks them
 * before, because JavaScript has no compiler that knows the types.
 */
const dialect: Dialect = {
  missingMethod: '// throws TypeError',
  readOnlyWrite: '// throws TypeError',
  empty: (name) => `let ${name} = null;`,
};

export const javascriptAdapter: LanguageAdapter = {
  id: 'javascript',
  displayName: 'JavaScript',
  identifier: camelCase,
  member: camelCase,
  privateMember: privateName,
  // JavaScript has no interfaces. The lessons write a contract as a comment with its name.
  interfaceName: (name) => name,
  literal,
  syntax: javascriptSyntax,
  write: writeIn(dialect),
  tokenize: (line) => tokenizeLine(line, grammar),
};
