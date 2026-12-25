import type { FactoryCommand } from '@objectverse/simulation-engine';
import { describe, expect, it } from 'vitest';
import { beginProgress, type LessonProgress } from '@/domain/lessonProgress.ts';
import { hasStarted } from '@/domain/lessonSteps.ts';
import { carSimulation, selectedCar } from '@/features/lessons/classes-and-objects/session.ts';
import type { ProgressRepository } from '@/services/progressRepository.ts';
import { createLessonSession } from '@/stores/createLessonSession.ts';
import { createTransferStore } from '@/stores/createTransferStore.ts';

class MemoryRepository implements ProgressRepository {
  saved: LessonProgress | null;
  isFull = false;

  constructor(saved: LessonProgress | null = null) {
    this.saved = saved;
  }
  load = () => this.saved;
  save = (_lessonId: string, progress: LessonProgress) => {
    if (!this.isFull) this.saved = progress;
    return !this.isFull;
  };
  subscribe = () => () => undefined;
}

const build: FactoryCommand = { type: 'manufacture' };
const startA: FactoryCommand = { type: 'start', carId: 'car-1' };
const { outline } = carSimulation;

function open(...commands: FactoryCommand[]) {
  const repository = new MemoryRepository();
  const session = createLessonSession(carSimulation, repository);
  commands.forEach((command) => session.getState().run(command));
  const progress = () => session.getState().progress;
  return { repository, session, progress, state: session.getState };
}

describe('selecting a car', () => {
  it('follows the first car and then leaves the choice to the learner', () => {
    const { state } = open(build);
    expect(selectedCar(state())?.id).toBe('car-1');
    state().run(build);
    expect(selectedCar(state())?.id).toBe('car-1');
    state().select('car-2');
    expect(selectedCar(state())?.id).toBe('car-2');
  });

  it('moves on while the selected car does not exist at that point in time', () => {
    const { state } = open(build, build);
    state().select('car-2');
    state().seek(1);
    expect(selectedCar(state())?.id).toBe('car-1');
    state().seek(0);
    expect(selectedCar(state())).toBeUndefined();
    state().seek(2);
    expect(selectedCar(state())?.id).toBe('car-2');
  });

  it('moves on when the selected car is removed', () => {
    const { state } = open(build, build, { type: 'remove', carId: 'car-1' });
    expect(selectedCar(state())?.id).toBe('car-2');
  });
});

describe('the prediction', () => {
  it('brings two cars to learners who open the step with an empty workshop', () => {
    const { state, progress } = open();
    state().visit('predict');
    expect(state().timeline.current.state.cars).toHaveLength(2);
    expect(progress().tasks).toEqual([]);
  });

  it('keeps the cars that a learner has built', () => {
    const { state } = open(build);
    const before = state().timeline;
    state().visit('predict');
    expect(state().timeline).toBe(before);
  });

  it('starts Car A in the workshop as it is, if the question can be answered there', () => {
    const { state, progress } = open(build, build, {
      type: 'repaint',
      carId: 'car-2',
      color: 'green',
    });
    state().predict('stays-off');
    state().revealPrediction();
    const [a, b] = state().timeline.current.state.cars;
    expect(a).toMatchObject({ engineOn: true });
    expect(b).toMatchObject({ engineOn: false, color: 'green' });
    expect(progress().predictionRevealed).toBe(true);
  });

  it.each([
    ['there is no second car', [build]],
    ['Car A is running already', [build, build, startA]],
    ['Car A was removed', [build, build, { type: 'remove', carId: 'car-1' }]],
  ] as [string, FactoryCommand[]][])('uses two new cars when %s', (_reason, commands) => {
    const { state } = open(...commands);
    state().revealPrediction();
    const { state: lot, command } = state().timeline.current;
    expect(command).toEqual(startA);
    expect(lot.cars.map(({ engineOn }) => engineOn)).toEqual([true, false]);
    expect(state().timeline.lastIndex).toBe(3);
  });

  it('can be repeated, and the step stays done', () => {
    const { state, progress } = open();
    state().predict('starts-too');
    state().revealPrediction();
    state().retryPrediction();
    expect(progress()).toMatchObject({ prediction: null, predictionRevealed: false });
    expect(progress().completed).toContain('predict');
  });
});

describe('completing the workshop for the prediction', () => {
  // A lesson that adds the missing second car instead of starting again with two new ones.
  const completing = {
    ...carSimulation,
    prediction: {
      ...carSimulation.prediction,
      prepare: ({ cars }: { readonly cars: readonly unknown[] }) =>
        cars.length === 1 ? [build] : [],
    },
  };
  const repaintA: FactoryCommand = { type: 'repaint', carId: 'car-1', color: 'green' };

  function openCompleting(...commands: FactoryCommand[]) {
    const session = createLessonSession(completing, new MemoryRepository());
    commands.forEach((command) => session.getState().run(command));
    return session.getState;
  }

  it('keeps what the learner did when the added requests make the question fit', () => {
    const state = openCompleting(build, repaintA);
    state().revealPrediction();
    expect(state().timeline.commands).toEqual([build, repaintA, build, startA]);
    const [a, b] = state().timeline.current.state.cars;
    expect(a).toMatchObject({ engineOn: true, color: 'green' });
    expect(b).toMatchObject({ engineOn: false });
  });

  it('starts again from the setup when the added requests do not make it fit', () => {
    const state = openCompleting(build, startA);
    state().revealPrediction();
    expect(state().timeline.commands).toEqual([build, build, startA]);
    expect(state().timeline.current.state.cars.map(({ engineOn }) => engineOn)).toEqual([
      true,
      false,
    ]);
  });

  it('adds nothing when the workshop fits already', () => {
    const state = openCompleting(build, build);
    state().revealPrediction();
    expect(state().timeline.commands).toEqual([build, build, startA]);
  });
});

describe('tasks', () => {
  it('remembers what the learner has tried, even after the workshop is cleared', () => {
    const { state, progress } = open(build, build, startA, startA);
    state().clear();
    expect(state().timeline.lastIndex).toBe(0);
    expect(progress().tasks).toEqual(['build-first', 'build-second', 'refused', 'start']);
  });

  it('counts moving through the recording in both directions, but not standing still', () => {
    const { state, progress } = open(build, build);
    state().seek(2);
    expect(progress().tasks).not.toContain('step-back');
    state().seek(1);
    expect(progress().tasks).toContain('step-back');
    expect(progress().tasks).not.toContain('step-forward');
    state().seek(2);
    expect(progress().tasks).toContain('step-forward');
  });

  it('completes a step with its last task, and a reading step by moving on', () => {
    const { state, progress } = open(build);
    state().moveOn('build');
    expect(progress().completed).toEqual([]);
    state().moveOn('blueprint');
    expect(progress().completed).toEqual(['blueprint']);
    state().run(build);
    expect(progress().completed).toEqual(['blueprint', 'build']);
  });
});

describe('saving', () => {
  it('continues in exactly the same place', () => {
    const { repository, state } = open(build, build, startA);
    state().visit('replay');
    state().moveOn('blueprint');
    state().seek(2);
    state().answerTransfer('independent', 'phone-a');
    state().answerQuiz('equal-cars', 'no');
    state().submitQuiz();

    const restored = createLessonSession(carSimulation, repository).getState();
    expect(restored.timeline.current).toEqual(state().timeline.current);
    expect(restored.timeline.lastIndex).toBe(3);
    expect(restored.progress).toEqual(state().progress);
    expect(restored.progress).toMatchObject({
      lastStep: 'replay',
      completed: ['blueprint', 'build', 'quiz'],
      transfer: { independent: 'phone-a' },
      quizAnswers: { 'equal-cars': 'no' },
      quizSubmitted: true,
    });
    expect(selectedCar(restored)?.id).toBe('car-1');
  });

  it('saves what happened, not what the cars look like', () => {
    const { repository } = open(build, startA);
    expect(repository.saved).toMatchObject({ commands: [build, startA], cursor: 2 });
    expect(repository.saved).not.toHaveProperty('timeline');
  });

  it('saves nothing while nothing has changed', () => {
    const { repository, state } = open();
    state().visit('blueprint');
    state().select('car-1');
    state().seek(0);
    expect(repository.saved).toBeNull();
  });

  it('drops a recording with an invalid command, but keeps the answers', () => {
    const saved = {
      ...beginProgress(outline),
      commands: [build, { type: 'explode' }],
      cursor: 2,
      quizAnswers: { 'equal-cars': 'no' },
    };
    const { getState } = createLessonSession(carSimulation, new MemoryRepository(saved));
    expect(getState().timeline.lastIndex).toBe(0);
    expect(getState().progress.quizAnswers).toEqual({ 'equal-cars': 'no' });
  });

  it('knows when the browser refused to save, and when it works again', () => {
    const { repository, state } = open(build);
    expect(state().isSaved).toBe(true);
    repository.isFull = true;
    state().run(startA);
    expect(state().isSaved).toBe(false);
    repository.isFull = false;
    state().seek(1);
    expect(state().isSaved).toBe(true);
    expect(repository.saved).toMatchObject({ commands: [build, startA], cursor: 1 });
  });

  it('starts over on the same step', () => {
    const { repository, state, progress } = open(build);
    state().visit('experiment');
    state().startOver();
    expect(progress()).toMatchObject({ lastStep: 'experiment', tasks: [], completed: [] });
    expect(selectedCar(state())).toBeUndefined();
    expect(repository.saved?.commands).toEqual([]);
  });
});

describe('the store of a new example', () => {
  const libraryOf = (session: ReturnType<typeof open>['session']) =>
    createTransferStore<{ isClosed: boolean; close: () => void }>(session, (set) => ({
      isClosed: false,
      close: () => set({ isClosed: true }),
    }));

  it('keeps its state while the learner works, and starts over with the lesson', () => {
    const { session, state } = open(build);
    const library = libraryOf(session);
    library.getState().close();
    state().run(startA);
    state().seek(0);
    state().answerTransfer('two-phones', 'both');
    state().submitQuiz();
    state().clear();
    expect(library.getState().isClosed).toBe(true);

    state().startOver();
    expect(library.getState().isClosed).toBe(false);
    // What it can do stays, because the first state brings its actions along.
    library.getState().close();
    expect(library.getState().isClosed).toBe(true);
  });
});

describe('knowing whether a learner has started', () => {
  it.each([
    ['nothing was done', () => undefined, false],
    ['the first page was opened', (s) => s.visit('blueprint'), false],
    ['a car was built', (s) => s.run(build), true],
    ['another step was opened', (s) => s.visit('code'), true],
    ['a question was answered', (s) => s.answerQuiz('equal-cars', 'no'), true],
  ] as [string, (s: ReturnType<ReturnType<typeof open>['state']>) => void, boolean][])(
    'when %s',
    (_case, act, expected) => {
      const { repository, state } = open();
      act(state());
      expect(hasStarted(outline, repository.saved)).toBe(expected);
    },
  );
});

it('loads an example recording at its beginning, with one refusal at its end', () => {
  const { state } = open();
  state().loadExampleRun();
  const { cursor, steps, lastIndex } = state().timeline;
  expect(cursor).toBe(0);
  expect(
    steps.flatMap(({ index, outcome }) => (outcome?.status === 'refused' ? index : [])),
  ).toEqual([lastIndex]);
});
