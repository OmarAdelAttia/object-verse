import {
  CarFactoryEngine,
  Timeline,
  type FactoryCommand,
  type FactoryOutcome,
  type FactoryState,
} from '@objectverse/simulation-engine';

export type FactoryTimeline = Timeline<FactoryState, FactoryCommand, FactoryOutcome>;

export const TWO_CARS: readonly FactoryCommand[] = [
  { type: 'manufacture' },
  { type: 'manufacture' },
];

/** A recording of its own, for demonstrations that must not touch the learner's lesson. */
export const twoParkedCars = (): FactoryTimeline =>
  Timeline.replay(new CarFactoryEngine(), TWO_CARS);
