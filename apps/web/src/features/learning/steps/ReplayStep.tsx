import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { useContinueAt } from '@/hooks/useContinueAt.ts';
import { useLesson, useRecording } from '../lessonContext.ts';
import { WORKBENCH_ID } from '../workbench/Workbench.tsx';
import styles from './Steps.module.scss';

/** Offers a recording to learners who open this step before making one of their own. */
export function ReplayStep() {
  const { t } = useTranslation();
  const { steps } = useRecording();
  const { loadExampleRun } = useLesson().session.getState();
  const continueAt = useContinueAt();
  if (steps.length > 1) return null;

  const load = () => {
    loadExampleRun();
    continueAt(document.getElementById(WORKBENCH_ID));
  };
  return (
    <section className={styles.result}>
      <p>{t('lesson.loadExampleHint')}</p>
      <Button variant="primary" onClick={load}>
        {t('lesson.loadExample')}
      </Button>
    </section>
  );
}
