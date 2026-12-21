import type { LessonOutline } from '@objectverse/educational-content';
import {
  CarFactoryEngine,
  isFactoryCommand,
  type CarSnapshot,
  type FactoryCommand,
  type FactoryOutcome,
  type FactoryState,
  type FactoryStep,
} from '@objectverse/simulation-engine';
import outline from '@content/lessons/classes-and-objects/outline.json';
import { TWO_CARS } from '@/features/cars/twoParkedCars.ts';
import {
  createLessonSession,
  type LessonSession,
  type LessonSimulation,
} from '@/stores/createLessonSession.ts';

const FIRST_CAR = 'car-1';

export const carSimulation: LessonSimulation<FactoryState, FactoryCommand, FactoryOutcome> = {
  outline: outline as LessonOutline,
  engine: new CarFactoryEngine(),
  isCommand: isFactoryCommand,
  tasksAchievedBy,
  // Ends with an action that is refused, because a moving car cannot be refueled.
  exampleRun: [
    ...TWO_CARS,
    { type: 'start', carId: FIRST_CAR },
    { type: 'accelerate', carId: FIRST_CAR },
    { type: 'accelerate', carId: FIRST_CAR },
    { type: 'repaint', carId: FIRST_CAR, color: 'blue' },
    { type: 'refuel', carId: FIRST_CAR },
  ],
  prediction: {
    setup: TWO_CARS,
    // The question is about starting a parked Car A that has a neighbor.
    isReady: ({ cars }) =>
      cars.length > 1 && cars.some(({ id, engineOn }) => id === FIRST_CAR && !engineOn),
    event: { type: 'start', carId: FIRST_CAR },
  },
};

function tasksAchievedBy({ command, outcome, state }: FactoryStep): readonly string[] {
  if (!command || !outcome) return [];
  if (outcome.status === 'refused') return ['refused'];
  switch (command.type) {
    case 'manufacture':
      return state.cars.length > 1 ? ['build-first', 'build-second'] : ['build-first'];
    case 'start':
    case 'accelerate':
    case 'repaint':
      return outcome.carId === FIRST_CAR ? [command.type] : [];
    default:
      return [];
  }
}

export const useCarSession = createLessonSession(carSimulation);

type CarSession = LessonSession<FactoryState, FactoryCommand, FactoryOutcome>;

/** The car that the buttons work on: the chosen one while it exists, otherwise the first one. */
export function selectedCar({ timeline, selected }: CarSession): CarSnapshot | undefined {
  const { cars } = timeline.current.state;
  return cars.find(({ id }) => id === selected) ?? cars[0];
}
