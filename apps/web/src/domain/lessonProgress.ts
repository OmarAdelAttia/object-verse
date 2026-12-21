import type { LessonOutline } from '@objectverse/educational-content';

/** Chosen option per question. */
export type Answers = Readonly<Record<string, string>>;

/**
 * Everything needed to continue a lesson. The simulation is saved as its commands: replaying them
 * rebuilds the same states, and a saved state can never contradict the rules of the engine.
 */
export interface LessonProgress {
  /** Grows when the learner starts over. A later round replaces everything from an earlier one. */
  readonly round: number;
  /** Steps that were done once. "Answer again" does not take them back. */
  readonly completed: readonly string[];
  readonly tasks: readonly string[];
  readonly lastStep: string;
  readonly commands: readonly unknown[];
  readonly cursor: number;
  readonly prediction: string | null;
  readonly predictionRevealed: boolean;
  readonly transfer: Answers;
  readonly quizAnswers: Answers;
  readonly quizSubmitted: boolean;
  /** Counts the changes of each part. The higher number is the newer part, in whichever tab. */
  readonly revisions: Revisions;
}

/** Fields that only make sense together, such as the answers of a quiz and whether it is over. */
const PARTS = {
  position: ['lastStep'],
  recording: ['commands', 'cursor'],
  prediction: ['prediction', 'predictionRevealed'],
  transfer: ['transfer'],
  quiz: ['quizAnswers', 'quizSubmitted'],
} as const satisfies Readonly<Record<string, readonly (keyof LessonProgress)[]>>;

type Part = keyof typeof PARTS;
type Revisions = Readonly<Record<Part, number>>;
type PartField = (typeof PARTS)[Part][number];
export type ProgressChange = Partial<Pick<LessonProgress, PartField | 'completed' | 'tasks'>>;

const UNCHANGED: Revisions = { position: 0, recording: 0, prediction: 0, transfer: 0, quiz: 0 };
const PART_NAMES = Object.keys(PARTS) as readonly Part[];

export const beginProgress = ({ steps }: LessonOutline): LessonProgress => ({
  round: 0,
  completed: [],
  tasks: [],
  lastStep: steps[0]?.id ?? '',
  commands: [],
  cursor: 0,
  prediction: null,
  predictionRevealed: false,
  transfer: {},
  quizAnswers: {},
  quizSubmitted: false,
  revisions: UNCHANGED,
});

/** Forgets everything but the page that is open. */
export const beginAgain = (outline: LessonOutline, progress: LessonProgress): LessonProgress => ({
  ...beginProgress(outline),
  round: progress.round + 1,
  lastStep: progress.lastStep,
});

/** Applies a change and counts it. Returns the same object if nothing is different. */
export function reviseProgress(progress: LessonProgress, change: ProgressChange): LessonProgress {
  const isChanged = (field: PartField) =>
    field in change && !isEqual(change[field], progress[field]);
  const revised = PART_NAMES.filter((part) => PARTS[part].some(isChanged));
  const completed = union(progress.completed, change.completed ?? []);
  const tasks = union(progress.tasks, change.tasks ?? []);
  const isSame =
    revised.length === 0 && completed === progress.completed && tasks === progress.tasks;
  if (isSame) return progress;

  const revisions = Object.fromEntries(
    PART_NAMES.map((part) => [part, progress.revisions[part] + Number(revised.includes(part))]),
  ) as Revisions;
  return { ...progress, ...change, completed, tasks, revisions };
}

/**
 * Joins what two tabs know about one lesson. Finished steps and tasks of both are kept. Of every
 * other part the newer one counts as a whole, because a mixture of two recordings would be a story
 * that nobody has seen.
 *
 * The order does not matter, and merging twice changes nothing. That is why tabs need no leader:
 * each merges whatever it finds, and all arrive at the same result.
 */
export function mergeProgress(one: LessonProgress, other: LessonProgress): LessonProgress {
  if (one.round !== other.round) return one.round > other.round ? one : other;

  const newer = (part: Part): LessonProgress => {
    const difference = one.revisions[part] - other.revisions[part];
    if (difference !== 0) return difference > 0 ? one : other;
    // Two tabs changed the same part in the same moment. Any rule will do if all tabs apply it.
    const textOf = (progress: LessonProgress) =>
      JSON.stringify(PARTS[part].map((field) => progress[field]));
    return textOf(one) >= textOf(other) ? one : other;
  };
  const [position, recording, prediction, transfer, quiz] = [
    newer('position'),
    newer('recording'),
    newer('prediction'),
    newer('transfer'),
    newer('quiz'),
  ];
  return {
    round: one.round,
    completed: union(one.completed, other.completed),
    tasks: union(one.tasks, other.tasks),
    lastStep: position.lastStep,
    commands: recording.commands,
    cursor: recording.cursor,
    prediction: prediction.prediction,
    predictionRevealed: prediction.predictionRevealed,
    transfer: transfer.transfer,
    quizAnswers: quiz.quizAnswers,
    quizSubmitted: quiz.quizSubmitted,
    revisions: {
      position: position.revisions.position,
      recording: recording.revisions.recording,
      prediction: prediction.revisions.prediction,
      transfer: transfer.revisions.transfer,
      quiz: quiz.revisions.quiz,
    },
  };
}

/** True if both hold the same values, also after one of them went through a file. */
export const isEqual = (one: unknown, other: unknown): boolean =>
  Object.is(one, other) || JSON.stringify(one) === JSON.stringify(other);

/** A sorted list, so that equal sets are equal lists in every tab. */
export function union(items: readonly string[], added: readonly string[]): readonly string[] {
  if (added.every((item) => items.includes(item))) return items;
  return [...new Set([...items, ...added])].sort();
}
