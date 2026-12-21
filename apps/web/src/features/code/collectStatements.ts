import type { LanguageAdapter } from '@objectverse/language-adapters';
import type { Statement } from '@objectverse/simulation-engine';
import type { LineRange } from './CodeView.tsx';

/**
 * Writes a recording as a program and marks the lines that the current step ran. Steps without
 * code, such as building on a full lot, leave no line in it.
 */
export function collectStatements(
  steps: readonly (readonly Statement[])[],
  cursor: number,
  adapter: LanguageAdapter,
) {
  const lines: string[] = [];
  let highlight: LineRange | undefined;
  for (const [index, statements] of steps.entries()) {
    const start = lines.length;
    lines.push(...statements.map(adapter.write));
    if (index === cursor && statements.length > 0) highlight = { start, end: lines.length - 1 };
  }
  return { lines, highlight };
}
