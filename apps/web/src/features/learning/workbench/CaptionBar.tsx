import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Statement } from '@/features/code/CodeLine.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useRecording } from '../lessonContext.ts';
import styles from './CaptionBar.module.scss';

/** Says what just happened, in words and in code. Screen readers hear the words. */
export function CaptionBar() {
  const { t } = useTranslation();
  const adapter = useLanguageAdapter();
  const { current, narrate } = useRecording();
  const statements = current.code.statements.map(adapter.write);

  return (
    <div className={styles.caption} data-status={current.status}>
      <p role="status" className={styles.words}>
        {narrate(current.index).map((sentence) => (
          <span key={sentence}>{sentence} </span>
        ))}
      </p>
      {statements.length > 0 && (
        <div className={styles.code}>
          <span className="visuallyHidden">{t('workbench.executed')}: </span>
          {/* A step can run several statements, such as the two constructors of the bank. */}
          {statements.map((statement, index) => (
            <Fragment key={index}>
              {index > 0 && <br />}
              <Statement adapter={adapter}>{statement}</Statement>
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
