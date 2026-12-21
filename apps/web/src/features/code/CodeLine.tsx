import type { LanguageAdapter } from '@objectverse/language-adapters';
import styles from './Code.module.scss';

interface CodeLineProps {
  readonly adapter: LanguageAdapter;
  readonly children: string;
}

/** One line of syntax-colored source. */
export function CodeLine({ adapter, children }: CodeLineProps) {
  return adapter.tokenize(children).map(({ kind, text }, index) =>
    kind === 'plain' ? (
      text
    ) : (
      <span key={index} className={styles[kind]}>
        {text}
      </span>
    ),
  );
}

/** A statement inside running text. Code reads left to right in every language. */
export function Statement({ adapter, children }: CodeLineProps) {
  return (
    <code dir="ltr" className={styles.statement}>
      <CodeLine adapter={adapter}>{children}</CodeLine>
    </code>
  );
}
