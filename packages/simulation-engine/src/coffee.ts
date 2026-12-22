import type { SimulationEngine, Transition } from './engine.ts';
import type { TimelineStep } from './timeline.ts';

/** Simplified educational rules. They are not a model of a real coffee machine. */
export const COFFEE_RULES = {
  /** A full tank holds water for this many cups. */
  tank: 3,
} as const;

/** The two objects of the lesson. Their fronts are alike, and their insides differ. */
export const COFFEE_OBJECTS = ['beans', 'capsules'] as const;
export type CoffeeObject = (typeof COFFEE_OBJECTS)[number];

export const COFFEE_OPERATIONS = ['brew', 'fill', 'by-hand'] as const;
/**
 * `brew` and `fill` are the two buttons of the contract that both machines keep. `by-hand` is a
 * program that does the work of the button itself, by calling the steps of the bean machine.
 */
export type CoffeeOperation = (typeof COFFEE_OPERATIONS)[number];

/** The steps inside each machine, in the order in which its `brew` runs them. */
export const MACHINE_STEPS = {
  beans: ['grind', 'heat', 'pump'],
  capsules: ['pierce', 'heat', 'pump'],
} as const satisfies Readonly<Record<CoffeeObject, readonly string[]>>;

export type MachineStep = (typeof MACHINE_STEPS)[CoffeeObject][number];

/**
 * The program "by hand" was written for the bean machine. It calls these steps, whichever machine
 * it is given.
 */
export const BY_HAND_STEPS = MACHINE_STEPS.beans;

/**
 * Whether other code may call the steps. The bean machine shows them, the capsule machine hides
 * them.
 */
export const HAS_PUBLIC_STEPS: Readonly<Record<CoffeeObject, boolean>> = {
  beans: true,
  capsules: false,
};

/** The complete, immutable state of one machine at one moment. */
export interface MachineSnapshot {
  /** Water in the tank, counted in cups. */
  readonly water: number;
}

export interface CoffeeState {
  readonly beans: MachineSnapshot;
  readonly capsules: MachineSnapshot;
}

export interface CoffeeCommand {
  readonly type: CoffeeOperation;
  readonly target: CoffeeObject;
}

/**
 * `no-water`: the pump found the tank empty, which the contract allows: `brew` then says no. A
 * `no-such-step`: the program called a step that the machine does not offer to other code.
 */
export type CoffeeRefusal = 'no-water' | 'no-such-step';

export type CoffeeOutcome =
  | {
      readonly status: 'accepted';
      readonly target: CoffeeObject;
      /** The steps that ran, in order. Filling the tank runs none. */
      readonly ran: readonly MachineStep[];
      /** Water in the tank before and after, in cups. */
      readonly from: number;
      readonly to: number;
    }
  | {
      readonly status: 'refused';
      readonly target: CoffeeObject;
      readonly reason: CoffeeRefusal;
      /** The steps that ran before the one that failed. */
      readonly ran: readonly MachineStep[];
      readonly failed: MachineStep;
    };

export type CoffeeStep = TimelineStep<CoffeeState, CoffeeCommand, CoffeeOutcome>;

/** Whether code outside the machine can call one of its steps by this name. */
export const isCallableFromOutside = (target: CoffeeObject, step: MachineStep): boolean =>
  HAS_PUBLIC_STEPS[target] && MACHINE_STEPS[target].some((own) => own === step);

const FULL: MachineSnapshot = Object.freeze({ water: COFFEE_RULES.tank });

/** Two machines that keep the same contract, each with a full tank. */
export class CoffeeEngine implements SimulationEngine<CoffeeState, CoffeeCommand, CoffeeOutcome> {
  readonly initialState: CoffeeState = Object.freeze({ beans: FULL, capsules: FULL });

  execute(
    state: CoffeeState,
    { type, target }: CoffeeCommand,
  ): Transition<CoffeeState, CoffeeOutcome> {
    const { water } = state[target];
    if (type === 'fill') {
      return {
        state: withWater(state, target, COFFEE_RULES.tank),
        outcome: { status: 'accepted', target, ran: [], from: water, to: COFFEE_RULES.tank },
      };
    }

    // `brew` runs the steps of the machine itself. By hand, the program calls the steps that it was
    // written for, and it stops at the first one that the machine does not offer.
    const steps = type === 'brew' ? MACHINE_STEPS[target] : BY_HAND_STEPS;
    const missing =
      type === 'by-hand' && steps.find((step) => !isCallableFromOutside(target, step));
    if (missing) {
      return {
        state,
        outcome: { status: 'refused', target, reason: 'no-such-step', ran: [], failed: missing },
      };
    }

    // Every step before the pump always works. The pump needs water for a cup.
    const pump = steps.indexOf('pump');
    if (water === 0) {
      return {
        state,
        outcome: {
          status: 'refused',
          target,
          reason: 'no-water',
          ran: steps.slice(0, pump),
          failed: 'pump',
        },
      };
    }
    return {
      state: withWater(state, target, water - 1),
      outcome: { status: 'accepted', target, ran: steps, from: water, to: water - 1 },
    };
  }
}

// Each step keeps a frozen state, as the cars and the bank do, so that recorded history cannot be
// edited.
const withWater = (state: CoffeeState, target: CoffeeObject, water: number): CoffeeState => {
  const machine = Object.freeze({ water });
  return Object.freeze(
    target === 'beans' ? { ...state, beans: machine } : { ...state, capsules: machine },
  );
};

/** Guards data from outside the program, such as a saved session. */
export function isCoffeeCommand(value: unknown): value is CoffeeCommand {
  if (typeof value !== 'object' || value === null) return false;
  const { type, target } = value as Partial<Record<keyof CoffeeCommand, unknown>>;
  return (
    COFFEE_OPERATIONS.some((operation) => operation === type) &&
    COFFEE_OBJECTS.some((object) => object === target)
  );
}
