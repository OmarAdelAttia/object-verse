import type { LanguageAdapter } from '@objectverse/language-adapters';
import {
  BASE_OF,
  CLASS_OF,
  EXTENDS_BASE,
  VEHICLE_OBJECTS,
  WHEELS,
  overridden,
  type VehicleClass,
  type VehicleCommand,
  type VehicleField,
  type VehicleMethod,
  type VehicleObject,
  type VehicleStep,
} from '@objectverse/simulation-engine';

/** A class that a request reached, and the beat at which the picture shows it. */
export interface Visit {
  readonly owner: VehicleClass;
  readonly at: number;
}

/**
 * The way of one request through the family, counted in beats from the moment it starts. The
 * picture shows each part at its beat and keeps it afterwards, so the order of events can still be
 * read when the movement is over, or when there is no movement at all.
 */
export interface Trace {
  readonly object: VehicleObject;
  /** The method of a call, or `null` while an object is built. */
  readonly method: VehicleMethod | null;
  /** The classes the request looked at, in order. */
  readonly looks: readonly Visit[];
  /** The classes in which a call did not find its method. Each says so one beat after the look. */
  readonly misses: readonly Visit[];
  /** The methods or constructors that ran, in the order in which they started. */
  readonly ran: readonly Visit[];
  /** The class whose method of the same name did not run, because the subclass replaced it. */
  readonly replaced: VehicleClass | null;
  /** When the request moves along the line between the class of the object and `Vehicle`. */
  readonly climbAt: number | null;
  /** When the object shows what the request did. */
  readonly effectAt: number;
}

/**
 * Where a request went, or `null` if it went nowhere: before the first request, and for requests
 * that the page never offers, such as building an object twice.
 *
 * A call takes two beats for each class: one to look, and one to find the method or to say that it
 * is not here. A method that calls the one above it with `super` takes one more beat. Building an
 * object starts the constructor of its class, which hands over to the one of `Vehicle` at once.
 */
export function traceOf({ outcome }: VehicleStep): Trace | null {
  if (!outcome) return null;
  const { target: object } = outcome;

  if (outcome.type === 'build') {
    if (outcome.status === 'refused') return null;
    const own = CLASS_OF[object];
    return {
      object,
      method: null,
      looks: [
        { owner: own, at: 0 },
        { owner: 'Vehicle', at: 2 },
      ],
      misses: [],
      ran: [
        { owner: own, at: 0 },
        { owner: 'Vehicle', at: 2 },
      ],
      replaced: null,
      climbAt: 1,
      effectAt: 3,
    };
  }

  if (outcome.status === 'refused' && outcome.reason === 'not-built') return null;
  const { type: method, searched, ran } = outcome;
  const isFound = ran.length > 0;
  const foundAt = 2 * searched.length - 1;
  const misses = searched
    .slice(0, isFound ? -1 : undefined)
    .map((owner, index) => ({ owner, at: 2 * index + 1 }));
  const visits = ran.map((owner, index) => ({ owner, at: foundAt + index }));
  const looks = [
    ...searched.map((owner, index) => ({ owner, at: 2 * index })),
    // A call with `super` reaches the class above without looking for the method on the way.
    ...visits.filter(({ owner }) => !searched.includes(owner)),
  ];
  const [found] = ran;
  return {
    object,
    method,
    looks,
    misses,
    ran: visits,
    replaced: found && ran.length === 1 ? overridden(found, method) : null,
    climbAt: searched.length > 1 || ran.length > 1 ? 1 : null,
    effectAt: Math.max(...looks.map(({ at }) => at), ...misses.map(({ at }) => at), foundAt) + 1,
  };
}

/** How a method of a subclass relates to the one of the same name above it. */
export type MethodKind = 'replaces' | 'extends' | 'new';

export function methodKind(owner: VehicleClass, method: VehicleMethod): MethodKind {
  if (EXTENDS_BASE[owner].includes(method)) return 'extends';
  return overridden(owner, method) ? 'replaces' : 'new';
}

/** The object of a subclass, such as the truck for `Truck`. `Vehicle` has none of its own. */
export const objectOf = (owner: VehicleClass): VehicleObject | null =>
  VEHICLE_OBJECTS.find((object) => CLASS_OF[object] === owner) ?? null;

/** The first line of a class, such as `class Truck(Vehicle):` or `class Truck extends Vehicle {`. */
export function classHeader({ id }: LanguageAdapter, owner: VehicleClass): string {
  const base = BASE_OF[owner];
  if (id === 'python') return base ? `class ${owner}(${base}):` : `class ${owner}:`;
  return base ? `class ${owner} extends ${base} {` : `class ${owner} {`;
}

/**
 * The constructor of a class as its code starts it. A subclass shows the call that hands its
 * wheels to `Vehicle`, because that is all it does before it sets its own fields.
 */
export function constructorCode({ id }: LanguageAdapter, owner: VehicleClass): string {
  const object = objectOf(owner);
  if (!object) return id === 'python' ? '__init__(self, wheels)' : 'constructor(wheels)';
  const wheels = WHEELS[object];
  return id === 'python' ? `super().__init__(${wheels})` : `super(${wheels})`;
}

/** A private field as the code writes it: `_cargo` in Python, `#cargo` in TypeScript. */
export const fieldCode = (adapter: LanguageAdapter, field: VehicleField): string =>
  `${{ python: '_', typescript: '#' }[adapter.id]}${adapter.identifier(field)}`;

export const methodCode = (adapter: LanguageAdapter, method: VehicleMethod): string =>
  `${adapter.identifier(method)}()`;

/** A button as code writes it: `Truck()` or `new Truck()` to build, `truck.honk()` to call. */
export function requestCode(adapter: LanguageAdapter, { type, target }: VehicleCommand): string {
  if (type === 'build') {
    const owner = CLASS_OF[target];
    return adapter.id === 'python' ? `${owner}()` : `new ${owner}()`;
  }
  return `${adapter.identifier(target)}.${adapter.identifier(type)}()`;
}
