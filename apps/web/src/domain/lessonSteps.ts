import type { LessonOutline, StepOutline } from '@objectverse/educational-content';
import type { LessonProgress } from './lessonProgress.ts';

/** Moving through the recording counts as a task in every lesson that lists these ids. */
export const REPLAY_TASKS = { back: 'step-back', forward: 'step-forward' } as const;

/** False for steps that only tell something. Moving on from them is what completes them. */
function hasActivity(step: StepOutline): boolean {
  if (step.kind === 'workbench') return step.tasks !== undefined;
  return step.kind !== 'concepts' && step.kind !== 'code';
}

function isActivityDone(step: StepOutline, progress: LessonProgress): boolean {
  switch (step.kind) {
    case 'workbench':
    case 'replay':
      return step.tasks?.every((task) => progress.tasks.includes(task)) ?? false;
    case 'predict':
      return progress.predictionRevealed;
    case 'transfer':
      return step.questions.every((question) => Object.hasOwn(progress.transfer, question));
    case 'quiz':
      return progress.quizSubmitted;
    case 'concepts':
    case 'code':
      return false;
  }
}

const isDone = (step: StepOutline, progress: LessonProgress): boolean =>
  progress.completed.includes(step.id) || isActivityDone(step, progress);

/** Ids of the finished steps, in teaching order. */
export const stepsDone = ({ steps }: LessonOutline, progress: LessonProgress): readonly string[] =>
  steps.filter((step) => isDone(step, progress)).map(({ id }) => id);

/** False while a step still has something to try, so that the page can point to that first. */
export const isReadyToMoveOn = (step: StepOutline, progress: LessonProgress): boolean =>
  !hasActivity(step) || isDone(step, progress);

/** The outline of the lesson that was open last, or of the first one for new visitors. */
export const lessonToOpen = (
  lessons: readonly { readonly outline: LessonOutline }[],
  lastLesson: string | null,
): LessonOutline | undefined =>
  (lessons.find(({ outline }) => outline.id === lastLesson) ?? lessons[0])?.outline;

/** The step to open for a learner who comes back, or the first one for everybody else. */
export const stepToOpen = ({ steps }: LessonOutline, progress: LessonProgress | null): string =>
  (steps.find(({ id }) => id === progress?.lastStep) ?? steps[0])?.id ?? '';

/** Looking at the first page of a lesson does not count as a start. */
export function hasStarted(outline: LessonOutline, progress: LessonProgress | null): boolean {
  if (!progress) return false;
  const { position: _position, ...activity } = progress.revisions;
  return (
    stepToOpen(outline, progress) !== outline.steps[0]?.id ||
    progress.completed.length > 0 ||
    Object.values(activity).some((changes) => changes > 0)
  );
}
