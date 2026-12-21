import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { useContinueOnChange } from '@/hooks/useContinueAt.ts';
import type { LessonData } from '@/services/content.ts';
import { AnswerChoices } from '../AnswerChoices.tsx';
import { useLesson, useSession } from '../lessonContext.ts';
import styles from './Steps.module.scss';

/** The learner commits to an answer first. Only then does the engine start. */
export function PredictStep({ lesson: { prediction } }: Pick<LessonData, 'lesson'>) {
  const { t } = useTranslation();
  const id = useId();
  const answer = useSession(({ progress }) => progress.prediction);
  const isRevealed = useSession(({ progress }) => progress.predictionRevealed);
  const { predict, revealPrediction, retryPrediction } = useLesson().session.getState();
  const chosen = prediction.options.find((option) => option.id === answer);
  const reader = useContinueOnChange(isRevealed);

  if (isRevealed && chosen) {
    return (
      <section
        ref={reader}
        tabIndex={-1}
        aria-labelledby={`${id}-result`}
        aria-describedby={`${id}-reason`}
        className={styles.result}
      >
        <h2 id={`${id}-result`}>{t('predict.result')}</h2>
        <p id={`${id}-reason`}>{chosen.feedback}</p>
        <p className={styles.muted}>{t('predict.yourPrediction', { answer: chosen.label })}</p>
        <Button onClick={retryPrediction}>{t('predict.retry')}</Button>
      </section>
    );
  }

  return (
    <div className={styles.stack}>
      <AnswerChoices
        ref={reader}
        question={prediction}
        selected={answer}
        onSelect={predict}
        reveal="none"
      />
      {chosen && (
        <Button variant="primary" onClick={revealPrediction}>
          {prediction.reveal}
        </Button>
      )}
    </div>
  );
}
