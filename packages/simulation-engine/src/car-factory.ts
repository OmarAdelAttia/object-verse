import {
  CAR_FIELDS,
  Car,
  DEFAULT_PAINT,
  PAINT_COLORS,
  type CarField,
  type CarId,
  type CarRefusal,
  type CarResponse,
  type CarSnapshot,
  type PaintColor,
} from './car.ts';
import type { SimulationEngine, Transition } from './engine.ts';
import type { TimelineStep } from './timeline.ts';

/** Four cars keep the comparison readable on a phone screen. */
export const LOT_CAPACITY = 4;

export interface FactoryState {
  readonly cars: readonly CarSnapshot[];
  /** Serial of the next car. It only grows, so an identity is never given to a second car. */
  readonly nextSerial: number;
}

export const CAR_OPERATIONS = ['start', 'switch-off', 'accelerate', 'brake', 'refuel'] as const;
export type CarOperation = (typeof CAR_OPERATIONS)[number];

export type FactoryCommand =
  | { readonly type: 'manufacture'; readonly color?: PaintColor }
  | { readonly type: CarOperation; readonly carId: CarId }
  | { readonly type: 'repaint'; readonly carId: CarId; readonly color: PaintColor }
  | { readonly type: 'remove'; readonly carId: CarId };

export type FieldChange = {
  [Field in CarField]: {
    readonly field: Field;
    readonly from: CarSnapshot[Field];
    readonly to: CarSnapshot[Field];
  };
}[CarField];

export type FactoryRefusal = CarRefusal | 'lot-full' | 'unknown-car';

export type FactoryOutcome =
  | {
      readonly status: 'accepted';
      readonly carId: CarId;
      readonly serial: number;
      readonly changes: readonly FieldChange[];
    }
  | {
      readonly status: 'refused';
      readonly carId: CarId | null;
      readonly serial: number | null;
      readonly reason: FactoryRefusal;
    };

export type FactoryStep = TimelineStep<FactoryState, FactoryCommand, FactoryOutcome>;

type FactoryTransition = Transition<FactoryState, FactoryOutcome>;

/** Turns commands into calls on real `Car` objects and records what came back. */
export class CarFactoryEngine implements SimulationEngine<
  FactoryState,
  FactoryCommand,
  FactoryOutcome
> {
  readonly initialState: FactoryState = Object.freeze({ cars: Object.freeze([]), nextSerial: 1 });

  execute(state: FactoryState, command: FactoryCommand): FactoryTransition {
    if (command.type === 'manufacture') return this.#manufacture(state, command.color);

    const before = state.cars.find((car) => car.id === command.carId);
    if (!before) return refused(state, null, 'unknown-car');
    if (command.type === 'remove') return this.#remove(state, before);

    const car = Car.restore(before);
    const response = operate(car, command);
    if (!response.accepted) return refused(state, before, response.reason);

    const after = car.snapshot();
    return {
      state: { ...state, cars: state.cars.map((item) => (item.id === after.id ? after : item)) },
      outcome: accepted(after, describeChanges(before, after)),
    };
  }

  #manufacture(state: FactoryState, color: PaintColor = DEFAULT_PAINT): FactoryTransition {
    if (state.cars.length >= LOT_CAPACITY) return refused(state, null, 'lot-full');
    const car = new Car(state.nextSerial, color).snapshot();
    return {
      state: { cars: [...state.cars, car], nextSerial: state.nextSerial + 1 },
      outcome: accepted(car, []),
    };
  }

  #remove(state: FactoryState, car: CarSnapshot): FactoryTransition {
    return {
      state: { ...state, cars: state.cars.filter((item) => item.id !== car.id) },
      outcome: accepted(car, []),
    };
  }
}

function operate(
  car: Car,
  command: Exclude<FactoryCommand, { type: 'manufacture' | 'remove' }>,
): CarResponse {
  switch (command.type) {
    case 'start':
      return car.start();
    case 'switch-off':
      return car.switchOff();
    case 'accelerate':
      return car.accelerate();
    case 'brake':
      return car.brake();
    case 'refuel':
      return car.refuel();
    case 'repaint':
      return car.repaint(command.color);
  }
}

function accepted(car: CarSnapshot, changes: readonly FieldChange[]): FactoryOutcome {
  return { status: 'accepted', carId: car.id, serial: car.serial, changes };
}

function refused(
  state: FactoryState,
  car: CarSnapshot | null,
  reason: FactoryRefusal,
): FactoryTransition {
  return {
    state,
    outcome: { status: 'refused', carId: car?.id ?? null, serial: car?.serial ?? null, reason },
  };
}

function describeChanges(before: CarSnapshot, after: CarSnapshot): readonly FieldChange[] {
  return CAR_FIELDS.filter((field) => before[field] !== after[field]).map(
    (field) => ({ field, from: before[field], to: after[field] }) as FieldChange,
  );
}

/** Guards data from outside the program, such as a saved session. */
export function isFactoryCommand(value: unknown): value is FactoryCommand {
  if (typeof value !== 'object' || value === null || !('type' in value)) return false;
  const command = value as { type: unknown; carId?: unknown; color?: unknown };
  if (command.type === 'manufacture') {
    return command.color === undefined || isPaintColor(command.color);
  }
  if (typeof command.carId !== 'string' || !/^car-[1-9]\d*$/.test(command.carId)) return false;
  if (command.type === 'repaint') return isPaintColor(command.color);
  return command.type === 'remove' || CAR_OPERATIONS.some((name) => name === command.type);
}

function isPaintColor(value: unknown): value is PaintColor {
  return PAINT_COLORS.some((color) => color === value);
}
