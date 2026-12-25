import type { LessonOutline } from '@objectverse/educational-content';
import { Timeline, type SimulationEngine, type TimelineStep } from '@objectverse/simulation-engine';
import { create } from 'zustand';
import {
  beginAgain,
  beginProgress,
  isEqual,
  mergeProgress,
  reviseProgress,
  type LessonProgress,
  type ProgressChange,
} from '@/domain/lessonProgress.ts';
import { REPLAY_TASKS, isReadyToMoveOn, stepsDone } from '@/domain/lessonSteps.ts';
import { progressRepository, type ProgressRepository } from '@/services/progressRepository.ts';

/** What a lesson has to say about its simulation. Everything else works the same in each lesson. */
export interface LessonSimulation<State, Command, Outcome> {
  readonly outline: LessonOutline;
  readonly engine: SimulationEngine<State, Command, Outcome>;
  /** Recognizes commands that were saved earlier, possibly edited by hand. */
  readonly isCommand: (value: unknown) => value is Command;
  /** The tasks of the outline that a recorded step fulfils. */
  readonly tasksAchievedBy: (step: TimelineStep<State, Command, Outcome>) => readonly string[];
  /** A short story for learners who open a later step first, and for demonstrations in class. */
  readonly exampleRun: readonly Command[];
  readonly prediction: {
    /** What has to happen before the question makes sense. */
    readonly setup: readonly Command[];
    /** Whether the question can be answered with what is in the workbench now. */
    readonly isReady: (state: State) => boolean;
    /**
     * Requests that bring the workbench as the learner left it into the situation of the question,
     * such as adding the one object that is still missing. When they make the question fit, the
     * learner keeps what they did. Without them, or when they do not fit, the workbench starts
     * again from `setup`.
     */
    readonly prepare?: (state: State) => readonly Command[];
    /** The event that the question is about. */
    readonly event: Command;
  };
}

/** The part of a session that is the same in every lesson. The lesson page uses only this. */
export interface SharedSession {
  readonly progress: LessonProgress;
  /** False when the browser refused to store the progress, for example in some private windows. */
  readonly isSaved: boolean;
  readonly seek: (index: number) => void;
  readonly clear: () => void;
  readonly loadExampleRun: () => void;
  readonly visit: (step: string) => void;
  readonly moveOn: (step: string) => void;
  readonly predict: (option: string) => void;
  readonly revealPrediction: () => void;
  readonly retryPrediction: () => void;
  readonly answerTransfer: (question: string, option: string) => void;
  readonly answerQuiz: (question: string, option: string) => void;
  readonly submitQuiz: () => void;
  readonly retryQuiz: () => void;
  readonly startOver: () => void;
}

export interface LessonSession<State, Command, Outcome> extends SharedSession {
  readonly timeline: Timeline<State, Command, Outcome>;
  /** Id of the object the learner chose to work on. At the current step it may not exist. */
  readonly selected: string | null;
  readonly run: (command: Command) => void;
  readonly select: (object: string) => void;
}

/**
 * Holds one lesson while it is open and saves every change at once. Other tabs may have the same
 * lesson open. Each change is therefore made on top of what they have saved, and what they save
 * shows up here too.
 *
 * The repository is a parameter (dependency injection), so tests need no browser storage.
 */
export function createLessonSession<State, Command, Outcome>(
  simulation: LessonSimulation<State, Command, Outcome>,
  repository: ProgressRepository = progressRepository,
) {
  type Session = LessonSession<State, Command, Outcome>;
  type Change = Omit<ProgressChange, 'commands' | 'cursor'> &
    Partial<Pick<Session, 'timeline' | 'selected'>>;

  const { outline, engine, prediction } = simulation;
  const replay = (commands: readonly Command[], cursor?: number) =>
    Timeline.replay(engine, commands, cursor);
  // One invalid command would change the meaning of every later one, so the recording is dropped.
  const restore = ({ commands, cursor }: LessonProgress) =>
    commands.every(simulation.isCommand) ? replay(commands, cursor) : replay([]);

  const noteStepsDone = (progress: LessonProgress) =>
    reviseProgress(progress, { completed: stepsDone(outline, progress) });

  return create<Session>()((set, get) => {
    const save = (progress: LessonProgress) => ({
      progress,
      isSaved: repository.save(outline.id, progress),
    });

    /** Takes over what another tab has saved since the last change in this one. */
    const catchUp = (): void => {
      const stored = repository.load(outline.id);
      const { progress } = get();
      const merged = stored ? noteStepsDone(mergeProgress(progress, stored)) : progress;
      if (isEqual(merged, progress)) return;
      const isSameRecording =
        merged.cursor === progress.cursor && isEqual(merged.commands, progress.commands);
      set({ progress: merged, ...(!isSameRecording && { timeline: restore(merged) }) });
    };

    const change = (next: (session: Session) => Change): void => {
      catchUp();
      const session = get();
      const { timeline = session.timeline, selected = session.selected, ...values } = next(session);
      const { commands, cursor } = timeline;
      const progress = noteStepsDone(
        reviseProgress(session.progress, {
          ...values,
          ...(timeline !== session.timeline && { commands, cursor }),
        }),
      );
      set({ timeline, selected, ...(progress !== session.progress && save(progress)) });
    };

    repository.subscribe(outline.id, () => {
      catchUp();
      // If both tabs changed something in the same moment, the stored version lacks a part that
      // only this tab knows.
      const stored = repository.load(outline.id);
      const { progress } = get();
      if (stored && !isEqual(stored, progress)) set(save(progress));
    });

    const saved = noteStepsDone(repository.load(outline.id) ?? beginProgress(outline));
    return {
      progress: saved,
      timeline: restore(saved),
      selected: null,
      isSaved: true,

      run: (command) =>
        change((session) => {
          const timeline = session.timeline.dispatch(command);
          return { timeline, tasks: simulation.tasksAchievedBy(timeline.current) };
        }),
      select: (selected) => change(() => ({ selected })),
      seek: (index) =>
        change((session) => {
          const timeline = session.timeline.seek(index);
          const distance = timeline.cursor - session.timeline.cursor;
          if (distance === 0) return {};
          return { timeline, tasks: [distance < 0 ? REPLAY_TASKS.back : REPLAY_TASKS.forward] };
        }),
      clear: () => change(() => ({ timeline: replay([]), selected: null })),
      loadExampleRun: () =>
        change(() => ({ timeline: replay(simulation.exampleRun, 0), selected: null })),

      visit: (lastStep) =>
        change(({ timeline }) => {
          const step = outline.steps.find(({ id }) => id === lastStep);
          // Learners who open the prediction first find everything that it talks about.
          const needsSetup =
            step?.kind === 'predict' && timeline.lastIndex === 0 && prediction.setup.length > 0;
          return { lastStep, ...(needsSetup && { timeline: replay(prediction.setup) }) };
        }),
      moveOn: (id) =>
        change(({ progress }) => {
          const step = outline.steps.find((candidate) => candidate.id === id);
          return step && isReadyToMoveOn(step, progress) ? { completed: [id] } : {};
        }),

      predict: (option) => change(() => ({ prediction: option })),
      revealPrediction: () =>
        change((session) => {
          // The experiment has to show what was asked. If the workbench no longer fits the
          // question, and the lesson cannot complete it, it starts again from the situation that
          // the question describes.
          const fits = ({ current }: Timeline<State, Command, Outcome>) =>
            prediction.isReady(current.state);
          const completed = (prediction.prepare?.(session.timeline.current.state) ?? []).reduce(
            (timeline, command) => timeline.dispatch(command),
            session.timeline,
          );
          const prepared = [session.timeline, completed].find(fits) ?? replay(prediction.setup);
          const timeline = prepared.dispatch(prediction.event);
          const tasks = simulation.tasksAchievedBy(timeline.current);
          return { timeline, tasks, selected: null, predictionRevealed: true };
        }),
      retryPrediction: () => change(() => ({ prediction: null, predictionRevealed: false })),

      answerTransfer: (question, option) =>
        change(({ progress }) => ({ transfer: { ...progress.transfer, [question]: option } })),

      answerQuiz: (question, option) =>
        change(({ progress }) => ({
          quizAnswers: { ...progress.quizAnswers, [question]: option },
        })),
      submitQuiz: () => change(() => ({ quizSubmitted: true })),
      retryQuiz: () => change(() => ({ quizAnswers: {}, quizSubmitted: false })),

      startOver: () => {
        catchUp();
        const fresh = beginAgain(outline, get().progress);
        set({ timeline: replay([]), selected: null, ...save(fresh) });
      },
    };
  });
}
