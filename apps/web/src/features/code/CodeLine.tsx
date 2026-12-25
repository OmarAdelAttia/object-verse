import type { LanguageAdapter } from '@objectverse/language-adapters';
import { Fragment, type ReactNode } from 'react';
import { breaksIn } from '@/components/BreakableCode.tsx';
import styles from './Code.module.scss';

interface CodeLineProps {
  readonly adapter: LanguageAdapter;
  readonly children: string;
}

const NO_BREAKS: ReadonlySet<number> = new Set();

/** The text of a token that starts at `start` in its line, with a chance to wrap at each break. */
function withBreaks(text: string, start: number, breaks: ReadonlySet<number>): ReactNode {
  const parts: ReactNode[] = [];
  let from = 0;
  for (let offset = 0; offset < text.length; offset += 1) {
    if (start + offset > 0 && breaks.has(start + offset)) {
      parts.push(text.slice(from, offset), <wbr key={offset} />);
      from = offset;
    }
  }
  parts.push(text.slice(from));
  return parts;
}

/** The tokens of a line, each with the offset where it starts. */
function placed(adapter: LanguageAdapter, line: string) {
  let start = 0;
  return adapter.tokenize(line).map((token) => {
    const at = start;
    start += token.text.length;
    return { ...token, start: at };
  });
}

/** One line of syntax-colored source. `breaks` are the places where it may wrap. */
export function CodeLine({
  adapter,
  children,
  breaks = NO_BREAKS,
}: CodeLineProps & { readonly breaks?: ReadonlySet<number> }) {
  return placed(adapter, children).map(({ kind, text, start }, index) => {
    const content = breaks.size > 0 ? withBreaks(text, start, breaks) : text;
    return kind === 'plain' ? (
      <Fragment key={index}>{content}</Fragment>
    ) : (
      <span key={index} className={styles[kind]}>
        {content}
      </span>
    );
  });
}

/**
 * A statement inside running text. Code reads left to right in every language. When it does not
 * fit on its line, it wraps where code may wrap, as `account` above `.withdraw(600)`, and never
 * inside a number.
 */
export function Statement({ adapter, children }: CodeLineProps) {
  return (
    <code dir="ltr" className={styles.statement}>
      <CodeLine adapter={adapter} breaks={breaksIn(children)}>
        {children}
      </CodeLine>
    </code>
  );
}
