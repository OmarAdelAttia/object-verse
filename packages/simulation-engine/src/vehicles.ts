import type { SimulationEngine, Transition } from './engine.ts';
import type { TimelineStep } from './timeline.ts';

/** Simplified educational rules. They are not a model of real vehicles. */
export const VEHICLE_RULES = {
  /** No vehicle of the lesson drives faster than this, in km/h. */
  topSpeed: 60,
  /** What `accelerate` of `Vehicle` adds to the speed. */
  step: 10,
  /** What the motorcycle's own `accelerate` adds instead. */
  motorcycleStep: 20,
  /** Crates that fit on the truck. */
  capacity: 3,
} as const;

/** The three objects of the lesson, one of each subclass. */
export const VEHICLE_OBJECTS = ['car', 'motorcycle', 'truck'] as const;
export type VehicleObject = (typeof VEHICLE_OBJECTS)[number];

/** The base class first, then its three subclasses. */
export const VEHICLE_CLASSES = ['Vehicle', 'Car', 'Motorcycle', 'Truck'] as const;
export type VehicleClass = (typeof VEHICLE_CLASSES)[number];

/** The class of each object. */
export const CLASS_OF = {
  car: 'Car',
  motorcycle: 'Motorcycle',
  truck: 'Truck',
} as const satisfies Readonly<Record<VehicleObject, VehicleClass>>;

/** The base class of each class. `Vehicle` has none that the lesson shows. */
export const BASE_OF: Readonly<Record<VehicleClass, VehicleClass | null>> = {
  Vehicle: null,
  Car: 'Vehicle',
  Motorcycle: 'Vehicle',
  Truck: 'Vehicle',
};

export const VEHICLE_METHODS = ['accelerate', 'brake', 'honk', 'load'] as const;
export type VehicleMethod = (typeof VEHICLE_METHODS)[number];

/**
 * The methods that each class writes itself. A class inherits every other method of its base
 * class. The car writes none, the motorcycle replaces one, and the truck changes one and adds one.
 */
export const OWN_METHODS: Readonly<Record<VehicleClass, readonly VehicleMethod[]>> = {
  Vehicle: ['accelerate', 'brake', 'honk'],
  Car: [],
  Motorcycle: ['accelerate'],
  Truck: ['honk', 'load'],
};

/**
 * Methods that call the method of the same name in their base class with `super`, before they add
 * their own part. Every other method of a subclass replaces the inherited one completely.
 */
export const EXTENDS_BASE: Readonly<Record<VehicleClass, readonly VehicleMethod[]>> = {
  Vehicle: [],
  Car: [],
  Motorcycle: [],
  Truck: ['honk'],
};

export const VEHICLE_FIELDS = ['wheels', 'speed', 'cargo'] as const;
export type VehicleField = (typeof VEHICLE_FIELDS)[number];

/** The fields that the constructor of each class sets. */
export const OWN_FIELDS: Readonly<Record<VehicleClass, readonly VehicleField[]>> = {
  Vehicle: ['wheels', 'speed'],
  Car: [],
  Motorcycle: [],
  Truck: ['cargo'],
};

/** The number that each subclass hands to the constructor of `Vehicle`. */
export const WHEELS: Readonly<Record<VehicleObject, number>> = { car: 4, motorcycle: 2, truck: 6 };

/** The complete, immutable state of one vehicle at one moment. */
export interface VehicleSnapshot {
  readonly wheels: number;
  readonly speed: number;
  /** Crates on the cargo bed. Only the truck has one. */
  readonly cargo?: number;
}

/** Each object is `null` until it is built. */
export type VehiclesState = Readonly<Record<VehicleObject, VehicleSnapshot | null>>;

export type VehicleOperation = 'build' | VehicleMethod;

export interface VehicleCommand {
  readonly type: VehicleOperation;
  readonly target: VehicleObject;
}

/** `beep` comes from `honk` of `Vehicle`, `toot` from the air horn that the truck adds. */
export type Sound = 'beep' | 'toot';

export interface Honk {
  readonly sound: Sound;
  /** The class whose code made the sound. */
  readonly owner: VehicleClass;
}

/** One part of building an object: the constructor of one class and the fields it set. */
export interface ConstructorPart {
  readonly owner: VehicleClass;
  readonly fields: readonly VehicleField[];
}

/** A field that a method set, with its value before and after. They are equal if nothing changed. */
export interface VehicleChange {
  readonly field: 'speed' | 'cargo';
  readonly from: number;
  readonly to: number;
}

/**
 * `no-such-method`: no class on the way up writes the method. `full`: the truck's `load` found no
 * room. `not-built` guards the engine, because the page offers methods only for a built object.
 */
export type CallRefusal = 'not-built' | 'no-such-method' | 'full';

/** A call that found a method: where it looked, and which methods ran. */
interface Call {
  readonly type: VehicleMethod;
  readonly target: VehicleObject;
  /** The classes in which the call looked for the method, from the class of the object up. */
  readonly searched: readonly VehicleClass[];
  /**
   * The methods that ran, in the order in which they started: the one that was found, then the one
   * it called with `super`. Empty if no method was found.
   */
  readonly ran: readonly VehicleClass[];
}

export type VehicleOutcome =
  | {
      readonly status: 'accepted';
      readonly type: 'build';
      readonly target: VehicleObject;
      /** In the order in which they set their fields: the base class first. */
      readonly parts: readonly ConstructorPart[];
    }
  /** Each slot holds one object, and the page offers building only for an empty one. */
  | {
      readonly status: 'refused';
      readonly type: 'build';
      readonly target: VehicleObject;
      readonly reason: 'built-already';
    }
  | (Call & {
      readonly status: 'accepted';
      readonly change: VehicleChange | null;
      readonly sounds: readonly Honk[];
    })
  | (Call & { readonly status: 'refused'; readonly reason: CallRefusal });

export type VehicleStep = TimelineStep<VehiclesState, VehicleCommand, VehicleOutcome>;

export interface Lookup {
  /** From the class of the object up to the class that has the method, or to the top. */
  readonly searched: readonly VehicleClass[];
  readonly found: VehicleClass | null;
}

/** Walks up from a class to the first one that writes the method itself. */
function search(from: VehicleClass | null, method: VehicleMethod): Lookup {
  const searched: VehicleClass[] = [];
  for (let owner = from; owner; owner = BASE_OF[owner]) {
    searched.push(owner);
    if (OWN_METHODS[owner].includes(method)) return { searched, found: owner };
  }
  return { searched, found: null };
}

/**
 * Where a call finds its method: in the class of the object, or else in its base class, and so on
 * up. Python and TypeScript look the same way for a hierarchy without multiple inheritance.
 */
export const lookUp = (target: VehicleObject, method: VehicleMethod): Lookup =>
  search(CLASS_OF[target], method);

/**
 * The class whose method a class overrides: the next one above it that writes a method of the same
 * name. `null` if the method is new, like the truck's `load`.
 */
export const overridden = (owner: VehicleClass, method: VehicleMethod): VehicleClass | null =>
  search(BASE_OF[owner], method).found;

/** The classes of an object from the top down: `Vehicle` first. */
export const classesOf = (target: VehicleObject): readonly VehicleClass[] => {
  const classes: VehicleClass[] = [];
  for (let owner: VehicleClass | null = CLASS_OF[target]; owner; owner = BASE_OF[owner]) {
    classes.unshift(owner);
  }
  return classes;
};

const EMPTY: VehiclesState = Object.freeze({ car: null, motorcycle: null, truck: null });

/** A car, a motorcycle and a truck, which the learner builds and drives. */
export class VehicleEngine implements SimulationEngine<
  VehiclesState,
  VehicleCommand,
  VehicleOutcome
> {
  readonly initialState: VehiclesState = EMPTY;

  execute(
    state: VehiclesState,
    command: VehicleCommand,
  ): Transition<VehiclesState, VehicleOutcome> {
    const { type, target } = command;
    const vehicle = state[target];

    if (type === 'build') {
      if (vehicle) {
        return { state, outcome: { status: 'refused', type, target, reason: 'built-already' } };
      }
      // The constructor of the subclass first hands the wheels to the one of `Vehicle`, and only
      // then sets its own fields. So the fields of the base class exist first.
      const parts = classesOf(target).map((owner) => ({ owner, fields: OWN_FIELDS[owner] }));
      const built: VehicleSnapshot = {
        wheels: WHEELS[target],
        speed: 0,
        ...(target === 'truck' && { cargo: 0 }),
      };
      return {
        state: withVehicle(state, target, built),
        outcome: { status: 'accepted', type, target, parts },
      };
    }

    const refuse = (
      reason: CallRefusal,
      searched: readonly VehicleClass[],
      ran: readonly VehicleClass[],
    ): Transition<VehiclesState, VehicleOutcome> => ({
      state,
      outcome: { status: 'refused', type, target, reason, searched, ran },
    });
    if (!vehicle) return refuse('not-built', [], []);

    const { searched, found } = lookUp(target, type);
    if (!found) return refuse('no-such-method', searched, []);
    const above = overridden(found, type);
    const ran = EXTENDS_BASE[found].includes(type) && above ? [found, above] : [found];
    const accept = (
      change: VehicleChange | null,
      sounds: readonly Honk[] = [],
    ): Transition<VehiclesState, VehicleOutcome> => ({
      state:
        change && change.from !== change.to
          ? withVehicle(state, target, { ...vehicle, [change.field]: change.to })
          : state,
      outcome: { status: 'accepted', type, target, searched, ran, change, sounds },
    });

    switch (type) {
      case 'accelerate': {
        // At the top speed, the speed stays where it is.
        const { topSpeed, step, motorcycleStep } = VEHICLE_RULES;
        const by = found === 'Motorcycle' ? motorcycleStep : step;
        const to = Math.min(vehicle.speed + by, topSpeed);
        return accept({ field: 'speed', from: vehicle.speed, to });
      }
      case 'brake':
        return accept({ field: 'speed', from: vehicle.speed, to: 0 });
      case 'honk':
        // The truck calls `honk` of `Vehicle` first and then adds its air horn.
        return accept(
          null,
          ran.toReversed().map((owner) => ({ sound: owner === 'Truck' ? 'toot' : 'beep', owner })),
        );
      case 'load': {
        const cargo = vehicle.cargo ?? 0;
        if (cargo >= VEHICLE_RULES.capacity) return refuse('full', searched, ran);
        return accept({ field: 'cargo', from: cargo, to: cargo + 1 });
      }
    }
  }
}

// Each step keeps a frozen state, as in the other lessons, so that recorded history cannot be
// edited.
const withVehicle = (
  state: VehiclesState,
  target: VehicleObject,
  vehicle: VehicleSnapshot,
): VehiclesState => Object.freeze({ ...state, [target]: Object.freeze({ ...vehicle }) });

/** Guards data from outside the program, such as a saved session. */
export function isVehicleCommand(value: unknown): value is VehicleCommand {
  if (typeof value !== 'object' || value === null) return false;
  const { type, target } = value as Partial<Record<keyof VehicleCommand, unknown>>;
  return (
    (type === 'build' || VEHICLE_METHODS.some((method) => method === type)) &&
    VEHICLE_OBJECTS.some((object) => object === target)
  );
}
