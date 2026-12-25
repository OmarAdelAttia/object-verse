import type { LanguageAdapter } from './language-adapter.ts';

/**
 * A statement as a button shows it: without the mark that ends it, because a button names what it
 * does and is no line of a program. `account.deposit(50);` becomes `account.deposit(50)`.
 */
export function withoutStatementEnd({ syntax }: LanguageAdapter, statement: string): string {
  const end = syntax.statementEnd;
  return end && statement.endsWith(end) ? statement.slice(0, -end.length) : statement;
}
