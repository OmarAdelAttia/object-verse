import { withoutStatementEnd, type LanguageAdapter } from '@objectverse/language-adapters';
import { FileText, Link } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import type { TransferPictureProps } from '@/features/learning/lessonContext.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './DocumentLab.module.scss';
import { useDocuments } from './documents.ts';

/** The texts of the program `documents`: a spelling mistake, its correction, and a change. */
const MISTAKE = 'Helo';
const CORRECTED = 'Hello';
const CHANGED = 'Hi';

/** The lines of the program that each button runs. */
function linesOf(
  adapter: LanguageAdapter,
  action: 'correct' | 'copy',
): readonly [string, ...string[]] {
  const { syntax } = adapter;
  const end = syntax.statementEnd;
  const text = (value: string) => adapter.literal(value);
  const field = adapter.member('text');
  return action === 'correct'
    ? [`link.${field} = ${text(CORRECTED)}${end}`]
    : [
        `${syntax.declare('own', 'Document', syntax.construct('Document', `shared.${field}`))}${end}`,
        `own.${field} = ${text(CHANGED)}${end}`,
      ];
}

/**
 * A shared document, as in the program of the transfer step. Your link leads to the document
 * itself, so a correction through it is in the document that your colleague sees. Your copy is a
 * document of its own. The first part corrects the document through the link, the second makes the
 * copy, and both show the same documents. What the learner did last belongs to each part.
 */
export function DocumentLab({ part }: TransferPictureProps) {
  const { t } = useTranslation('names-and-objects', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const { isCorrected, hasCopy } = useDocuments();
  const [last, setLast] = useState<'correct' | 'copy' | null>(null);
  const action = part === 'link' ? 'correct' : 'copy';

  // Each part speaks only of what its own button changes, so that a press in the other part does not
  // make a screen reader announce both. Its button stays, so the focus stays on it after a press.
  const sentence = () => {
    if (action === 'correct') {
      if (last) return t('documents.afterCorrect');
      return t(isCorrected ? 'documents.correctedAlready' : 'documents.start');
    }
    if (last) return t('documents.afterCopy');
    return t(hasCopy ? 'documents.copiedAlready' : 'documents.startCopy');
  };
  const run = () => {
    const documents = useDocuments.getState();
    if (action === 'correct') documents.correct();
    else documents.makeCopy();
    setLast(action);
  };

  return (
    <div className={styles.lab}>
      <div className={styles.scene} role="group" aria-label={t('documents.label')}>
        <div className={styles.link}>
          <Link size="1rem" aria-hidden="true" />
          <span className={styles.name}>
            {isDeveloper ? <code dir="ltr">link</code> : t('documents.link')}
          </span>{' '}
          <span className={styles.leads}>{t('documents.leadsTo')}</span>
        </div>
        <Page
          title={
            isDeveloper ? adapter.syntax.typedName('shared', 'Document') : t('documents.shared')
          }
          text={isCorrected ? CORRECTED : MISTAKE}
          isChanged={last === 'correct'}
        />
        {hasCopy && (
          <Page
            title={isDeveloper ? adapter.syntax.typedName('own', 'Document') : t('documents.copy')}
            text={CHANGED}
            isChanged={last === 'copy'}
            isCopy
          />
        )}
        <p className={styles.sentence} role="status">
          {sentence()}
        </p>
      </div>
      <div className={styles.caption}>
        <Button size="small" onClick={run}>
          {isDeveloper ? (
            <InlineCode code={withoutStatementEnd(adapter, linesOf(adapter, action)[0])} />
          ) : (
            t(action === 'correct' ? 'documents.correct' : 'documents.makeCopy')
          )}
        </Button>
        {last && (
          <div className={styles.lines}>
            {linesOf(adapter, last).map((line) => (
              <Statement key={line} adapter={adapter}>
                {line}
              </Statement>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface PageProps {
  readonly title: string;
  readonly text: string;
  readonly isChanged: boolean;
  readonly isCopy?: boolean;
}

function Page({ title, text, isChanged, isCopy = false }: PageProps) {
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  return (
    <div className={styles.page} data-copy={isCopy || undefined}>
      <p className={styles.title}>
        <FileText size="1rem" aria-hidden="true" />
        {isDeveloper ? <code dir="ltr">{title}</code> : title}
      </p>
      <p className={styles.text} dir="ltr" data-changed={isChanged || undefined}>
        {text}
      </p>
    </div>
  );
}
