import type { StepKind } from '@objectverse/educational-content';
import { useEffect, useMemo, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData } from 'react-router';
import { ButtonLink } from '@/components/Button.tsx';
import { RichText } from '@/components/RichText.tsx';
import { SegmentedControl } from '@/components/SegmentedControl.tsx';
import { isReadyToMoveOn } from '@/domain/lessonSteps.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useIsWide } from '@/hooks/useMediaQuery.ts';
import { usePageMeta } from '@/hooks/usePageMeta.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import type { LessonData, LessonSource } from '@/services/content.ts';
import { EXPLANATION_MODES, usePreferences } from '@/stores/preferences.ts';
import { LessonLanguageSwitch } from './LessonLanguageSwitch.tsx';
import styles from './LessonPage.module.scss';
import { LessonRail } from './LessonRail.tsx';
import { TaskList } from './TaskList.tsx';
import { inProgrammingLanguage } from './inProgrammingLanguage.ts';
import { useLesson, useSession } from './lessonContext.ts';
import { AboutLesson } from './steps/AboutLesson.tsx';
import { CodeStep } from './steps/CodeStep.tsx';
import { ConceptsStep } from './steps/ConceptsStep.tsx';
import { PredictStep } from './steps/PredictStep.tsx';
import { QuizStep } from './steps/QuizStep.tsx';
import { ReplayStep } from './steps/ReplayStep.tsx';
import { TransferStep } from './steps/TransferStep.tsx';
import { Workbench } from './workbench/Workbench.tsx';

interface StepLayout {
  /**
   * - `main`: part of the step, between the introduction and the details.
   * - `aside`: a companion to the text, shown only where there is room next to it.
   */
  readonly workbench: 'main' | 'aside' | 'none';
  /** Belongs to the introduction, because it tells the learner what to do in the workbench. */
  readonly Task?: ComponentType<LessonData>;
  readonly Detail?: ComponentType<LessonData>;
}

const LAYOUTS: Readonly<Record<StepKind, StepLayout>> = {
  workbench: { workbench: 'main' },
  predict: { workbench: 'main', Task: PredictStep },
  concepts: { workbench: 'aside', Detail: ConceptsStep },
  code: { workbench: 'main', Detail: CodeStep },
  replay: { workbench: 'main', Task: ReplayStep },
  transfer: { workbench: 'none', Detail: TransferStep },
  quiz: { workbench: 'none', Detail: QuizStep },
};

export function LessonPage() {
  const { t } = useTranslation();
  const source = useLoaderData<LessonSource>();
  // The texts change with the code, when the code of a newly chosen language has arrived.
  const adapter = useLanguageAdapter();
  const { names } = useLesson().examples;
  const data = useMemo(
    () => inProgrammingLanguage(source, adapter, names),
    [source, adapter, names],
  );
  const { lesson, steps, step } = data;
  const { id, kind } = step.outline;
  const { title, realLife, developer, tasks } = step.texts;
  const { workbench, Task, Detail } = LAYOUTS[kind];

  const mode = usePreferences((state) => state.mode);
  const update = usePreferences((state) => state.update);
  const { visit } = useLesson().session.getState();
  const isSaved = useSession((session) => session.isSaved);
  const isWide = useIsWide();

  useEffect(() => {
    visit(id);
    update({ lastLesson: lesson.id });
  }, [id, visit, lesson.id, update]);
  usePageMeta(t('meta.pageTitle', { page: `${title} · ${lesson.title}` }), lesson.summary);

  const simulation = (
    <div className={styles.workbench}>
      <Workbench texts={lesson.workbench} initialPanel={mode === 'developer' ? 'code' : 'state'} />
    </div>
  );

  return (
    <div className={styles.layout} data-workbench={workbench}>
      <LessonRail {...data} />

      <div className={styles.intro}>
        <div className={styles.modes}>
          <SegmentedControl
            legend={t('lesson.mode')}
            value={mode}
            onChange={(value) => update({ mode: value })}
            options={EXPLANATION_MODES.map((value) => ({
              value,
              label: t(`lesson.modes.${value}`),
            }))}
          />
          {(mode === 'developer' || kind === 'code') && <LessonLanguageSwitch />}
        </div>
        {!isSaved && (
          <p role="status" className={styles.notSaved}>
            {t('lesson.notSaved')}
          </p>
        )}
        <h1 tabIndex={-1}>{title}</h1>
        {(mode === 'developer' ? developer : realLife).map((paragraph) => (
          <p key={paragraph}>
            <RichText>{paragraph}</RichText>
          </p>
        ))}
        {Task && <Task {...data} />}
        {tasks && <TaskList tasks={tasks} />}
      </div>

      {workbench === 'main' && simulation}
      <div className={styles.detail}>
        {step === steps[0] && <AboutLesson {...data} />}
        {Detail && <Detail {...data} />}
        <StepNavigation {...data} />
      </div>
      {workbench === 'aside' && isWide && simulation}
    </div>
  );
}

/** Moves between the steps, and from the first or the last step to the lesson next to it. */
function StepNavigation({ lesson, steps, step, previousLesson, nextLesson }: LessonData) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { moveOn } = useLesson().session.getState();
  const isReady = useSession(({ progress }) => isReadyToMoveOn(step.outline, progress));
  const variant = isReady ? 'primary' : 'secondary';
  const position = steps.indexOf(step);
  const previous = steps[position - 1];
  const next = steps[position + 1];
  const pathTo = (id: string) => `/${locale}/learn/${lesson.id}/${id}`;
  // A lesson opens where the learner stopped, or at its first step.
  const lessonPath = (id: string) => `/${locale}/learn/${id}`;

  return (
    <nav aria-label={t('lesson.steps')} className={styles.navigation}>
      {previous ? (
        <ButtonLink to={pathTo(previous.outline.id)}>{t('lesson.back')}</ButtonLink>
      ) : previousLesson ? (
        <ButtonLink to={lessonPath(previousLesson.id)}>
          {t('lesson.previousLesson', { lesson: previousLesson.title })}
        </ButtonLink>
      ) : (
        <span />
      )}
      {next ? (
        <ButtonLink
          to={pathTo(next.outline.id)}
          variant={variant}
          onClick={() => moveOn(step.outline.id)}
        >
          {t('lesson.next', { step: next.texts.navLabel })}
        </ButtonLink>
      ) : nextLesson ? (
        <ButtonLink to={lessonPath(nextLesson.id)} variant={variant}>
          {t('lesson.nextLesson', { lesson: nextLesson.title })}
        </ButtonLink>
      ) : (
        <ButtonLink to={`/${locale}/roadmap`} variant={variant}>
          {t('lesson.finish')}
        </ButtonLink>
      )}
    </nav>
  );
}
