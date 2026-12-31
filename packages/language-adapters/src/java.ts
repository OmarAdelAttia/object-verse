import type { Literal } from '@objectverse/simulation-engine';
import { LINE_OR_BLOCK_COMMENT, camelCase, literal } from './javascript.ts';
import type { LanguageAdapter, LanguageSyntax, ValueKind } from './language-adapter.ts';
import { tokenizeLine, type Grammar } from './tokenizer.ts';

/**
 * The reserved words of Java (Java Language Specification, 3.9), with `var`, which the language
 * gives a meaning as the type of a local variable. `this` and `super` look like the constants, as
 * in JavaScript, because they name objects.
 */
export const JAVA_KEYWORDS: readonly string[] =
  'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp switch synchronized throw throws transient try var void volatile while'.split(
    ' ',
  );

const grammar: Grammar = {
  comment: LINE_OR_BLOCK_COMMENT,
  keywords: new Set(JAVA_KEYWORDS),
  constants: new Set(['true', 'false', 'null', 'this', 'super']),
  // An annotation such as `@Override` is one word, like `override` in TypeScript.
  annotation: /@[A-Za-z]\w*/y,
};

/** How Java names each kind of value that a parameter takes. */
const TYPES: Readonly<Record<ValueKind, string>> = { 'whole number': 'int' };

const list = (values: readonly Literal[]): string => values.map(literal).join(', ');

/** Objects by their names, one by one or as one list, followed by the values. */
const args = (values: readonly Literal[], objects?: readonly string[], asList = false): string => {
  const names = (objects ?? []).map(camelCase);
  const given = asList && objects ? [`List.of(${names.join(', ')})`] : names;
  return [...given, list(values)].filter(Boolean).join(', ');
};

/** Java declares the type of every name, and names a constructor after its class. */
const syntax: LanguageSyntax = {
  statementEnd: ';',
  nothing: 'null',
  construct: (type, args) => `new ${type}(${args})`,
  declare: (name, type, value) => `${type} ${name} = ${value}`,
  typedName: (name, type) => `${type} ${name}`,
  classHeader: (type, base) => (base ? `class ${type} extends ${base} {` : `class ${type} {`),
  // The label of an object names the type before the name, so the relation names its class again.
  extendsClause: (type, base) => `${type} extends ${base}`,
  constructorHeader: (type, parameters) =>
    `${type}(${parameters.map(({ name, kind }) => `${TYPES[kind]} ${name}`).join(', ')})`,
  superCall: (args) => `super(${args})`,
  superWord: 'super',
  // The annotation asks the compiler to check that the class above has such a method.
  overriding: (signature) => `@Override ${signature}`,
  // A method that is neither final, private nor static can be replaced.
  overridable: (signature) => signature,
  append: (list, item) => `${list}.add(${item})`,
};

export const javaAdapter: LanguageAdapter = {
  id: 'java',
  displayName: 'Java',
  identifier: camelCase,
  member: camelCase,
  // A private member is spelled as any other, so the pictures write the word that declares it.
  privateMember: (name) => `private ${camelCase(name)}`,
  interfaceName: (name) => name,
  literal,
  syntax,
  write(statement) {
    const name = camelCase(statement.name);
    switch (statement.kind) {
      case 'create': {
        const object = `new ${statement.type}(${args(statement.values, statement.objects, true)})`;
        return statement.isAssignment
          ? `${name} = ${object};`
          : `${statement.type} ${name} = ${object};`;
      }
      case 'call': {
        const line = `${name}.${camelCase(statement.method)}(${args(statement.values, statement.objects)});`;
        // The compiler knows the type of the name and refuses a method that the type does not have.
        return statement.isMissing ? `${line} // error: cannot find symbol` : line;
      }
      case 'alias': {
        const other = camelCase(statement.sameAs);
        return statement.isAssignment
          ? `${name} = ${other};`
          : `${statement.type} ${name} = ${other};`;
      }
      case 'assign': {
        const field = camelCase(statement.field);
        const line = `${name}.${field} = ${literal(statement.value)};`;
        // Java has no properties: a field that only a getter shows is private, and the compiler
        // refuses to write it from outside.
        return statement.isReadOnly ? `${line} // error: ${field} has private access` : line;
      }
      // Java has no statement that destroys an object, so none is invented here.
      case 'forget':
        return `// ${name} is not used from here on`;
      case 'release':
        return `${name} = null;`;
      case 'empty':
        return `${statement.type} ${name} = null;`;
      case 'function':
        return `${name}(${[...statement.objects.map(camelCase), list(statement.values)].filter(Boolean).join(', ')});`;
    }
  },
  tokenize: (line) => tokenizeLine(line, grammar),
};
