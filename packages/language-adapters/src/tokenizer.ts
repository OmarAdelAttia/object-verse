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
  /**
   * Colors a word that is neither a keyword nor a constant, for a language whose spelling does not
   * tell a type from a member: C# writes both with a capital letter, as in `Car` and `Speed`. It sees
   * the line before the word and after it.
   */
  readonly classify?: (word: string, before: string, after: string) => TokenKind;
  /** The strings of a language whose strings differ, as in C#, whose `$"…"` fills in values. */
  readonly string?: RegExp;
}

const STRING = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/y;
const NUMBER = /\d+(?:\.\d+)?/y;
const WORD = /[A-Za-z_]\w*/y;
/**
 * Stops before `@`, so that an annotation after spaces starts a token of its own, and before `$"`,
 * which starts an interpolated string of C#.
 */
const OTHER = /(?:(?!\$")[^\w"'#/@])+|./y;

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
    const string = match(grammar.string ?? STRING);
    if (string) {
      tokens.push({ kind: 'string', text: string });
      continue;
    }
    const start = position;
    const word = match(WORD);
    if (word) {
      const kind = classifyWord(word, line.slice(0, start), line.slice(position), grammar);
      tokens.push({ kind, text: word });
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

function classifyWord(word: string, before: string, after: string, grammar: Grammar): TokenKind {
  if (grammar.keywords.has(word)) return 'keyword';
  if (grammar.constants.has(word)) return 'constant';
  if (grammar.classify) return grammar.classify(word, before, after);
  if (/^[A-Z][a-z]/.test(word)) return 'type';
  return after.startsWith('(') ? 'function' : 'plain';
}
