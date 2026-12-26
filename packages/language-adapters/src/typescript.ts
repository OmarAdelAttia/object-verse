import {
  JAVASCRIPT_CONSTANTS,
  JAVASCRIPT_KEYWORDS,
  LINE_OR_BLOCK_COMMENT,
  camelCase,
  javascriptSyntax,
  literal,
  privateName,
  writeIn,
  type Dialect,
} from './javascript.ts';
import type { LanguageAdapter, LanguageSyntax } from './language-adapter.ts';
import { tokenizeLine, type Grammar } from './tokenizer.ts';

/** TypeScript is JavaScript with types, so it adds the words of its types to those of JavaScript. */
const grammar: Grammar = {
  comment: LINE_OR_BLOCK_COMMENT,
  keywords: new Set([
    ...JAVASCRIPT_KEYWORDS,
    ...'implements interface override private protected readonly type'.split(' '),
  ]),
  constants: new Set(JAVASCRIPT_CONSTANTS),
};

const syntax: LanguageSyntax = {
  ...javascriptSyntax,
  // With noImplicitOverride, which the examples use, the compiler requires the word.
  overriding: (signature) => `override ${signature}`,
};

/** The compiler knows the types, so it stops these programs before they run. */
const dialect: Dialect = {
  // The type of the object has no such method.
  missingMethod: '// error TS2339: property does not exist',
  // A getter without a setter makes the property read-only.
  readOnlyWrite: '// error TS2540: read-only property',
  // A name that points to nothing yet needs a type that allows it, and must not be constant.
  empty: (name, type) => `let ${name}: ${type} | null = null;`,
};

export const typescriptAdapter: LanguageAdapter = {
  id: 'typescript',
  displayName: 'TypeScript',
  identifier: camelCase,
  member: camelCase,
  privateMember: privateName,
  interfaceName: (name) => name,
  literal,
  syntax,
  write: writeIn(dialect),
  tokenize: (line) => tokenizeLine(line, grammar),
};
