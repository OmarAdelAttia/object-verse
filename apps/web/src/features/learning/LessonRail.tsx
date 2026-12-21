import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button.tsx';
import { Dialog } from '@/components/Dialog.tsx';
import { useIsWide } from '@/hooks/useMediaQuery.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import type { LessonData } from '@/services/content.ts';
import styles from './LessonRail.module.scss';
import { useLesson, useSession } from './lessonContext.ts';

type LessonRailProps = Pick<LessonData, 'lesson' | 'moduleNumber' | 'steps' | 'step'>;

/** Every step is open from the start. Teachers jump around, and so do people who revise. */
export function LessonRail({ lesson, moduleNumber, steps, step }: LessonRailProps) {
  const { t } = useTranslation();
  const isWide = useIsWide();
  const completed = useSession(({ progress }) => progress.completed);
  const total = steps.length;

  const content = (
    <>
      <StepList lesson={lesson} steps={steps} step={step} completed={completed} />
      <p className={styles.progress}>{t('lesson.progress', { done: completed.length, total })}</p>
      <StartOver />
    </>
  );
  return (
    <aside className={styles.rail}>
      {isWide ? (
        <>
          <p className={styles.module}>{t('lesson.module', { number: moduleNumber })}</p>
          <p className={styles.title}>{lesson.title}</p>
          {content}
        </>
      ) : (
        // A new step remounts the element, which closes the list after a choice.
        <details key={step.outline.id} className={styles.disclosure}>
          <summary>
            <span>
              <b>{lesson.title}</b>
              <small>
                {t('timeline.position', { current: steps.indexOf(step) + 1, total })}
                {' · '}
                {step.texts.navLabel}
              </small>
            </span>
            <ChevronDown size="1.25rem" aria-hidden="true" />
          </summary>
          <div>{content}</div>
        </details>
      )}
    </aside>
  );
}

interface StepListProps extends Pick<LessonData, 'lesson' | 'steps' | 'step'> {
  readonly completed: readonly string[];
}

function StepList({ lesson, steps, step: current, completed }: StepListProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  return (
    <nav aria-label={lesson.title}>
      <ol className={styles.steps}>
        {steps.map((step) => {
          const { id } = step.outline;
          const isDone = completed.includes(id);
          return (
            <li key={id}>
              <Link
                to={`/${locale}/learn/${lesson.id}/${id}`}
                aria-current={step === current ? 'step' : undefined}
              >
                <i data-done={isDone} aria-hidden="true" />
                {step.texts.navLabel}
                {isDone && <span className="visuallyHidden"> ({t('lesson.stepDone')})</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function StartOver() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { startOver } = useLesson().session.getState();
  return (
    <>
      <Button size="small" variant="quiet" onClick={() => setIsOpen(true)}>
        {t('lesson.startOver')}
      </Button>
      <Dialog
        title={t('lesson.startOver')}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        closeLabel={t('lesson.cancel')}
        actions={
          <Button
            variant="primary"
            onClick={() => {
              startOver();
              setIsOpen(false);
            }}
          >
            {t('lesson.startOverYes')}
          </Button>
        }
      >
        <p>{t('lesson.startOverConfirm')}</p>
      </Dialog>
    </>
  );
}
