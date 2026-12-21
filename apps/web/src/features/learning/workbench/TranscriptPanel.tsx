import { useTranslation } from 'react-i18next';
import { useLesson, useRecording } from '../lessonContext.ts';
import styles from './TranscriptPanel.module.scss';

/** The whole recording as text. It carries the same information as the animation. */
export function TranscriptPanel() {
  const { t } = useTranslation();
  const { steps, current, narrate } = useRecording();
  const { seek } = useLesson().session.getState();

  return (
    <ol className={styles.transcript}>
      {steps.map(({ index }) => (
        <li key={index}>
          <button
            type="button"
            aria-current={index === current.index ? 'step' : undefined}
            onClick={() => seek(index)}
          >
            <b>{index === 0 ? t('timeline.start') : index}</b>
            <span>{narrate(index).join(' ')}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
