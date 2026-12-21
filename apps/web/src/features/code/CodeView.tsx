import type { AnnotatedSource, LanguageAdapter } from '@objectverse/language-adapters';
import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './Code.module.scss';
import { CodeLine } from './CodeLine.tsx';

/** Zero-based and inclusive. */
export interface LineRange {
  readonly start: number;
  readonly end: number;
}

interface CodeViewProps {
  readonly adapter: LanguageAdapter;
  readonly source: Pick<AnnotatedSource, 'lines'>;
  /** Names the scrollable region for assistive technology. */
  readonly label: string;
  readonly fileName?: string;
  readonly highlight?: LineRange | undefined;
  readonly maxHeight?: string;
  readonly canCopy?: boolean;
}

export function CodeView({
  adapter,
  source,
  label,
  fileName,
  highlight,
  maxHeight,
  canCopy = false,
}: CodeViewProps) {
  const scroller = useRef<HTMLPreElement>(null);
  const start = highlight?.start;
  const lineCount = source.lines.length;

  // Brings the highlighted lines into view by scrolling the code only, never the page.
  useEffect(() => {
    const element = scroller.current;
    if (!element || start === undefined) return;
    const line = element.querySelectorAll<HTMLElement>('[data-line]')[start];
    if (line) element.scrollTop = line.offsetTop - element.clientHeight / 4;
  }, [start, lineCount]);

  return (
    <div className={styles.view}>
      {(fileName ?? canCopy) && (
        <div className={styles.bar}>
          <span dir="ltr">{fileName}</span>
          {canCopy && <CopyButton text={source.lines.join('\n')} />}
        </div>
      )}
      {/* Keyboard users need focus on a scrollable region to scroll it (axe: scrollable-region). */}
      <pre
        ref={scroller}
        dir="ltr"
        role="region"
        aria-label={label}
        // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
        tabIndex={0}
        className={styles.source}
        style={{ maxBlockSize: maxHeight }}
      >
        <code>
          {source.lines.map((line, index) => (
            <span
              key={index}
              data-line
              data-active={highlight && index >= highlight.start && index <= highlight.end}
              className={styles.line}
            >
              <CodeLine adapter={adapter}>{line}</CodeLine>
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

function CopyButton({ text }: { readonly text: string }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timer = setTimeout(() => setStatus('idle'), 2500);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  };

  const label = { idle: 'code.copy', copied: 'code.copied', failed: 'code.copyFailed' } as const;
  return (
    <button type="button" className={styles.copy} onClick={() => void copy()}>
      {status === 'copied' ? (
        <Check size="0.875rem" aria-hidden="true" />
      ) : (
        <Copy size="0.875rem" aria-hidden="true" />
      )}
      <span aria-live="polite">{t(label[status])}</span>
    </button>
  );
}
