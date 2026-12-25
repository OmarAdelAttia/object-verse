import type { SimulationEngine, Transition } from './engine.ts';
import type { TimelineStep } from './timeline.ts';

/**
 * The memory of the lesson _Names and objects_. Simplified educational rules, not a model of a
 * runtime: two names of the program lead to samples, a function has a name of its own while it
 * runs, and a sample that no name leads to any more is let go at once. CPython does that with most
 * objects, and JavaScript engines decide for themselves when they do it.
 */

/** The names of the program. Both lead to nothing at the start. */
export const NAMES = ['today', 'backup'] as const;
export type MemoryName = (typeof NAMES)[number];

/** The reading that adding through each name writes, so that every run is the same. */
export const READINGS: Readonly<Record<MemoryName, number>> = { today: 12, backup: 9 };

/** The reading that `measure` adds to the sample it is given. */
export const MEASURED = 7;

/** One sample. The program has no name for it of its own: it reaches it through its names. */
export interface Sample {
  /** Counted from 1 in the order in which the program makes samples, and never given twice. */
  readonly id: number;
  readonly readings: readonly number[];
}

/** The complete, immutable state of the memory at one moment. */
export interface MemoryState {
  /** The sample that each name of the program leads to, by its id, or `null` for nothing. */
  readonly names: Readonly<Record<MemoryName, number | null>>;
  /**
   * The frame of `measure` while it runs, on top of the frame of the program. Its parameter
   * `sample` leads to the sample that the call handed over. `null` while no function runs.
   */
  readonly measuring: { readonly sample: number } | null;
  /** Every sample that a name leads to, in the order of their ids. */
  readonly samples: readonly Sample[];
  /** The id of the next sample that the program makes. */
  readonly nextId: number;
}

/**
 * `name = Sample()` with `create`, `name = sameAs` with `alias`, `name = None` with `release`,
 * `name.add(reading)` with `add`, and `measure(name)` with `call`, which stays inside `measure` until
 * it returns with `return`.
 */
export type MemoryCommand =
  | { readonly type: 'create' | 'release' | 'add' | 'call'; readonly name: MemoryName }
  | { readonly type: 'alias'; readonly name: MemoryName; readonly sameAs: MemoryName }
  | { readonly type: 'return' };

/** The samples that no name leads to any more after a step, as they were when they were let go. */
interface Released {
  readonly released: readonly Sample[];
}

export type MemoryOutcome =
  /** The program made a new sample, and the name leads to it. It led to `before` until now. */
  | ({
      readonly status: 'accepted';
      readonly type: 'create';
      readonly name: MemoryName;
      readonly sample: number;
      readonly before: number | null;
    } & Released)
  /** The name leads where `sameAs` leads, which may be nothing. No sample was made or copied. */
  | ({
      readonly status: 'accepted';
      readonly type: 'alias';
      readonly name: MemoryName;
      readonly sameAs: MemoryName;
      readonly sample: number | null;
      readonly before: number | null;
    } & Released)
  /** The name leads to nothing now. It led to `before`, which may have been nothing too. */
  | ({
      readonly status: 'accepted';
      readonly type: 'release';
      readonly name: MemoryName;
      readonly before: number | null;
    } & Released)
  /** The sample got a reading. `others` are the other names of the program that lead to it. */
  | {
      readonly status: 'accepted';
      readonly type: 'add';
      readonly name: MemoryName;
      readonly sample: number;
      readonly reading: number;
      readonly others: readonly MemoryName[];
    }
  /** `measure` runs in a frame of its own, whose `sample` leads to the same sample as `name`. */
  | {
      readonly status: 'accepted';
      readonly type: 'call';
      readonly name: MemoryName;
      readonly sample: number;
      readonly reading: number;
    }
  /** `measure` returned, and its frame went with its name. `names` still lead to the sample. */
  | ({
      readonly status: 'accepted';
      readonly type: 'return';
      readonly sample: number;
      readonly names: readonly MemoryName[];
    } & Released)
  /** While `measure` runs, the program waits for it, so only its return can come next. */
  | {
      readonly status: 'refused';
      readonly type: 'create' | 'alias' | 'release' | 'add' | 'call';
      readonly reason: 'measuring';
    }
  /** The name leads to nothing, so there is no sample to add to or to measure. */
  | {
      readonly status: 'refused';
      readonly type: 'add' | 'call';
      readonly name: MemoryName;
      readonly reason: 'no-object';
    }
  | { readonly status: 'refused'; readonly type: 'return'; readonly reason: 'not-measuring' };

export type MemoryStep = TimelineStep<MemoryState, MemoryCommand, MemoryOutcome>;

const START: MemoryState = freeze({ today: null, backup: null }, null, [], 1);

/** The names of the program that lead to a sample, in the order of `NAMES`. */
export const namesOf = (state: MemoryState, sample: number): readonly MemoryName[] =>
  NAMES.filter((name) => state.names[name] === sample);

/**
 * The samples that the program can still reach: those that a name of the program leads to, and the
 * one that the name of `measure` leads to while it runs. A sample holds no other sample here, so a
 * sample is reached directly or not at all.
 */
export function reachableSamples(
  state: Pick<MemoryState, 'names' | 'measuring'>,
): ReadonlySet<number> {
  const ids = [...NAMES.map((name) => state.names[name]), state.measuring?.sample ?? null];
  return new Set(ids.filter((id) => id !== null));
}

/**
 * Names and samples. Assigning a name moves only where it leads, and no sample moves or is copied
 * with it. A sample that no name leads to any more leaves the memory in the same step.
 */
export class MemoryEngine implements SimulationEngine<MemoryState, MemoryCommand, MemoryOutcome> {
  readonly initialState: MemoryState = START;

  execute(state: MemoryState, command: MemoryCommand): Transition<MemoryState, MemoryOutcome> {
    if (command.type === 'return') return this.#return(state);
    if (state.measuring) return refuse(state, { type: command.type, reason: 'measuring' });
    switch (command.type) {
      case 'create': {
        const sample: Sample = Object.freeze({ id: state.nextId, readings: Object.freeze([]) });
        const samples = [...state.samples, sample];
        return point(state, command.name, sample.id, samples, state.nextId + 1, (released) => ({
          status: 'accepted',
          type: 'create',
          name: command.name,
          sample: sample.id,
          before: state.names[command.name],
          released,
        }));
      }
      case 'alias': {
        const sample = state.names[command.sameAs];
        return point(state, command.name, sample, state.samples, state.nextId, (released) => ({
          status: 'accepted',
          type: 'alias',
          name: command.name,
          sameAs: command.sameAs,
          sample,
          before: state.names[command.name],
          released,
        }));
      }
      case 'release':
        return point(state, command.name, null, state.samples, state.nextId, (released) => ({
          status: 'accepted',
          type: 'release',
          name: command.name,
          before: state.names[command.name],
          released,
        }));
      case 'add':
      case 'call':
        return this.#measure(state, command.type, command.name);
    }
  }

  /** Adds a reading through a name, or calls `measure`, which adds its reading through its own. */
  #measure(
    state: MemoryState,
    type: 'add' | 'call',
    name: MemoryName,
  ): Transition<MemoryState, MemoryOutcome> {
    const sample = state.names[name];
    if (sample === null) return refuse(state, { type, name, reason: 'no-object' });
    const reading = type === 'add' ? READINGS[name] : MEASURED;
    const samples = state.samples.map((each) =>
      each.id === sample
        ? Object.freeze({ ...each, readings: freezeList([...each.readings, reading]) })
        : each,
    );
    const measuring = type === 'call' ? Object.freeze({ sample }) : null;
    const next = freeze(state.names, measuring, samples, state.nextId);
    if (type === 'call') {
      return { state: next, outcome: { status: 'accepted', type, name, sample, reading } };
    }
    const others = namesOf(state, sample).filter((other) => other !== name);
    return {
      state: next,
      outcome: { status: 'accepted', type, name, sample, reading, others: freezeList(others) },
    };
  }

  #return(state: MemoryState): Transition<MemoryState, MemoryOutcome> {
    if (!state.measuring) return refuse(state, { type: 'return', reason: 'not-measuring' });
    const { sample } = state.measuring;
    const withoutFrame = freeze(state.names, null, state.samples, state.nextId);
    const { kept, released } = collect(withoutFrame, state.samples);
    const next = freeze(state.names, null, kept, state.nextId);
    return {
      state: next,
      outcome: {
        status: 'accepted',
        type: 'return',
        sample,
        names: freezeList(namesOf(next, sample)),
        released,
      },
    };
  }
}

/**
 * Points a name to a sample or to nothing, among `samples`, and lets go of every sample that no
 * name leads to afterwards.
 */
function point(
  state: MemoryState,
  name: MemoryName,
  sample: number | null,
  samples: readonly Sample[],
  nextId: number,
  outcome: (released: readonly Sample[]) => MemoryOutcome,
): Transition<MemoryState, MemoryOutcome> {
  const names = { ...state.names, [name]: sample };
  const pointed = freeze(names, state.measuring, samples, nextId);
  const { kept, released } = collect(pointed, samples);
  return { state: freeze(names, state.measuring, kept, nextId), outcome: outcome(released) };
}

/** Splits the samples into those that a name still leads to and those that it does not. */
function collect(state: MemoryState, samples: readonly Sample[]) {
  const reachable = reachableSamples(state);
  return {
    kept: samples.filter(({ id }) => reachable.has(id)),
    released: freezeList(samples.filter(({ id }) => !reachable.has(id))),
  };
}

// Each step keeps a frozen state, as in the other lessons, so that recorded history cannot be
// edited.
function freeze(
  names: Readonly<Record<MemoryName, number | null>>,
  measuring: MemoryState['measuring'],
  samples: readonly Sample[],
  nextId: number,
): MemoryState {
  return Object.freeze({
    names: Object.freeze({ ...names }),
    measuring,
    samples: freezeList(samples),
    nextId,
  });
}

function freezeList<Item>(items: readonly Item[]): readonly Item[] {
  return Object.freeze([...items]);
}

type Refusal = Extract<MemoryOutcome, { readonly status: 'refused' }>;

/** `Omit` for each member of a union, so that each refusal keeps its own reasons. */
type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

const refuse = (
  state: MemoryState,
  outcome: OmitEach<Refusal, 'status'>,
): Transition<MemoryState, MemoryOutcome> => ({
  state,
  outcome: { status: 'refused', ...outcome },
});

const isName = (value: unknown): value is MemoryName => NAMES.some((known) => known === value);

/** Guards data from outside the program, such as a saved session. */
export function isMemoryCommand(value: unknown): value is MemoryCommand {
  if (typeof value !== 'object' || value === null) return false;
  const { type, name, sameAs } = value as Partial<Record<'type' | 'name' | 'sameAs', unknown>>;
  switch (type) {
    case 'create':
    case 'release':
    case 'add':
    case 'call':
      return isName(name);
    case 'alias':
      return isName(name) && isName(sameAs);
    case 'return':
      return true;
    default:
      return false;
  }
}
