import type { Literal } from '@objectverse/simulation-engine';
import { LINE_OR_BLOCK_COMMENT, camelCase, literal } from './javascript.ts';
import type { LanguageAdapter, LanguageSyntax, ValueKind } from './language-adapter.ts';
import { tokenizeLine, type Grammar, type TokenKind } from './tokenizer.ts';

/**
 * The reserved words of C# (C# language reference, Keywords), without `true`, `false`, `null`,
 * `this` and `base`, which look like the constants, as in Java. Of the contextual keywords only
 * those that the programs use as such: elsewhere they are names like any other.
 */
export const CSHARP_KEYWORDS: readonly string[] = [
  ...'abstract as bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern finally fixed float for foreach goto if implicit in int interface internal is lock long namespace new object operator out override params private protected public readonly ref return sbyte sealed short sizeof stackalloc static string struct switch throw try typeof uint ulong unchecked unsafe ushort using virtual void volatile while'.split(
    ' ',
  ),
  ...'get init nameof record required set var'.split(' '),
];

/** A name of a type or of a member, which C# both writes with a capital letter. */
const PASCAL = /^[A-Z]\w*[a-z]/;
/** The words after which C# expects a type, such as `new Car` and `class Truck : Vehicle`. */
const BEFORE_TYPE =
  /(?:\b(?:new|class|interface|struct|record|enum|namespace|using|static|is|as)\s+|<|\s:\s+)$/;
/** What follows a type in a declaration: a type argument, `[]`, or a name, as in `Car carA =`. */
const AFTER_TYPE = /^(?:<|\[\]|\?\s+[a-z_]\w*\s*[=;,)]|\s+[A-Za-z_]\w*\s*(?:[=;,(){]|in\b|$))/;
/** A constructor is declared after its access, as in `public Car(string color)`. */
const ACCESS_BEFORE = /\b(?:public|private|protected|internal)\s+$/;
/** Parameters with their types, as a picture shows a constructor alone: `(int wheels)`. */
const DECLARED_PARAMETERS = /^\((?:\s*[A-Za-z_][\w<>[\]?]*\s+[A-Za-z_]\w*\s*,?)*\s*\)(?!\s*;)/;

/**
 * Tells a type from a member where the syntax does: after `new`, in a declaration, in the list of
 * base types or in a `using` line. A name before `(` is a method, unless it declares a constructor,
 * and a name after `.` is a member. Everything else, such as a property, stays plain.
 */
export function classifyCSharpWord(word: string, before: string, after: string): TokenKind {
  if (!PASCAL.test(word)) return after.startsWith('(') ? 'function' : 'plain';
  if (/^\s*(?:global\s+)?(?:using|namespace)\b/.test(before) || BEFORE_TYPE.test(before)) {
    return 'type';
  }
  if (after.startsWith('(')) {
    const isConstructor =
      ACCESS_BEFORE.test(before) || (before.trim() === '' && DECLARED_PARAMETERS.test(after));
    return isConstructor ? 'type' : 'function';
  }
  if (before.endsWith('.')) return 'plain';
  return AFTER_TYPE.test(after) ? 'type' : 'plain';
}

const grammar: Grammar = {
  comment: LINE_OR_BLOCK_COMMENT,
  keywords: new Set(CSHARP_KEYWORDS),
  constants: new Set(['true', 'false', 'null', 'this', 'base']),
  classify: classifyCSharpWord,
  // An interpolated string starts with `$` and is one string, values and all, as `$"{a} {b}"`.
  string: /\$?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/y,
};

/** `switch-off` and `engineOn` become `SwitchOff` and `EngineOn`, as C# names its members. */
export const pascalCase = (name: string): string => {
  const camel = camelCase(name);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
};

/** How C# names each kind of value that a parameter takes. */
const TYPES: Readonly<Record<ValueKind, string>> = { 'whole number': 'int' };

const list = (values: readonly Literal[]): string => values.map(literal).join(', ');

/** Objects by their names, one by one or as one collection expression, followed by the values. */
const args = (values: readonly Literal[], objects?: readonly string[], asList = false): string => {
  const names = (objects ?? []).map(camelCase);
  const given = asList && objects ? [`[${names.join(', ')}]`] : names;
  return [...given, list(values)].filter(Boolean).join(', ');
};

/**
 * C# names a constructor after its class, as Java does, but hands values to the constructor of the
 * base class before the body, after a colon, and reaches the base class with `base`. The braces of
 * a class stand on lines of their own, so its first line has none.
 */
const syntax: LanguageSyntax = {
  statementEnd: ';',
  nothing: 'null',
  construct: (type, args) => `new ${type}(${args})`,
  // The conventions of C# write `var` where the right side shows the type, as a new object does,
  // and the type itself where it does not, as in `Document link = shared`.
  declare: (name, type, value) =>
    value.startsWith(`new ${type}(`) ? `var ${name} = ${value}` : `${type} ${name} = ${value}`,
  typedName: (name, type) => `${type} ${name}`,
  classHeader: (type, base) => (base ? `class ${type} : ${base}` : `class ${type}`),
  extendsClause: (type, base) => `${type} : ${base}`,
  constructorHeader: (type, parameters) =>
    `${type}(${parameters.map(({ name, kind }) => `${TYPES[kind]} ${name}`).join(', ')})`,
  superCall: (args) => `: base(${args})`,
  superWord: 'base',
  // Only a method that its base class marks `virtual` can be replaced, and the word says so.
  overriding: (signature) => `override ${signature}`,
  overridable: (signature) => `virtual ${signature}`,
  append: (list, item) => `${list}.Add(${item})`,
};

export const csharpAdapter: LanguageAdapter = {
  id: 'csharp',
  displayName: 'C#',
  identifier: camelCase,
  member: pascalCase,
  // A private field starts with an underscore by the conventions of .NET, and `private` hides it.
  privateMember: (name, kind) =>
    kind === 'field' ? `private _${camelCase(name)}` : `private ${pascalCase(name)}`,
  interfaceName: (name) => `I${name}`,
  literal,
  syntax,
  write(statement) {
    const name = camelCase(statement.name);
    switch (statement.kind) {
      case 'create': {
        const object = `new ${statement.type}(${args(statement.values, statement.objects, true)})`;
        return statement.isAssignment ? `${name} = ${object};` : `var ${name} = ${object};`;
      }
      case 'call': {
        const line = `${name}.${pascalCase(statement.method)}(${args(statement.values, statement.objects)});`;
        // The compiler knows the type of the name and refuses a method that the type does not have.
        return statement.isMissing
          ? `${line} // error CS1061: does not contain a definition`
          : line;
      }
      case 'alias': {
        const other = camelCase(statement.sameAs);
        // The type is not plain from the other name, so the conventions of C# write it out.
        return statement.isAssignment
          ? `${name} = ${other};`
          : `${statement.type} ${name} = ${other};`;
      }
      case 'assign': {
        const line = `${name}.${pascalCase(statement.field)} = ${literal(statement.value)};`;
        // A property whose set accessor is private can be read from outside, but not written.
        return statement.isReadOnly
          ? `${line} // error CS0272: the set accessor is inaccessible`
          : line;
      }
      // C# has no statement that destroys an object, so none is invented here.
      case 'forget':
        return `// ${name} is not used from here on`;
      case 'release':
        return `${name} = null;`;
      // With nullable reference types, which new projects switch on, only `House?` may be null.
      case 'empty':
        return `${statement.type}? ${name} = null;`;
      case 'function':
        return `${pascalCase(statement.name)}(${[...statement.objects.map(camelCase), list(statement.values)].filter(Boolean).join(', ')});`;
    }
  },
  tokenize: (line) => tokenizeLine(line, grammar),
};
