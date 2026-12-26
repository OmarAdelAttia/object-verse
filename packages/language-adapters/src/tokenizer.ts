export type TokenKind =
  'keyword' | 'constant' | 'string' | 'number' | 'comment' | 'type' | 'function' | 'plain';

export interface Token {
  readonly kind: TokenKind;
  readonly text: string;
}

export interface Grammar {
  readonly comment: RegExp;
  readonly keywords: ReadonlySet<string>;
  readonly constants: ReadonlySet<string>;
  /** A word that starts with `@` and is colored as a keyword, such as `@Override` in Java. */
  readonly annotation?: RegExp;
}

const STRING = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/y;
const NUMBER = /\d+(?:\.\d+)?/y;
const WORD = /[A-Za-z_]\w*/y;
/** Stops before `@`, so that an annotation after spaces starts a token of its own. */
const OTHER = /[^\w"'#/@]+|./y;

/**
 * Splits one line into tokens for syntax coloring. It covers the subset of each language the
 * lessons use and is not a parser. Joining the token texts always reproduces the line.
 */
export function tokenizeLine(line: string, grammar: Grammar): readonly Token[] {
  const tokens: Token[] = [];
  let position = 0;
  const match = (pattern: RegExp): string | null => {
    pattern.lastIndex = position;
    const text = pattern.exec(line)?.[0] ?? null;
    if (text) position += text.length;
    return text;
  };

  while (position < line.length) {
    const comment = match(grammar.comment);
    if (comment) {
      tokens.push({ kind: 'comment', text: comment });
      continue;
    }
    const annotation = grammar.annotation && match(grammar.annotation);
    if (annotation) {
      tokens.push({ kind: 'keyword', text: annotation });
      continue;
    }
    const string = match(STRING);
    if (string) {
      tokens.push({ kind: 'string', text: string });
      continue;
    }
    const word = match(WORD);
    if (word) {
      tokens.push({ kind: classifyWord(word, line.charAt(position), grammar), text: word });
      continue;
    }
    const number = match(NUMBER);
    if (number) {
      tokens.push({ kind: 'number', text: number });
      continue;
    }
    tokens.push({ kind: 'plain', text: match(OTHER) ?? line.charAt(position++) });
  }
  return tokens;
}

function classifyWord(word: string, next: string, grammar: Grammar): TokenKind {
  if (grammar.keywords.has(word)) return 'keyword';
  if (grammar.constants.has(word)) return 'constant';
  if (/^[A-Z][a-z]/.test(word)) return 'type';
  return next === '(' ? 'function' : 'plain';
}
