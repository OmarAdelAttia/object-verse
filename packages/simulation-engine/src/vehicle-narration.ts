import {
  CLASS_OF,
  OWN_FIELDS,
  WHEELS,
  overridden,
  type Sound,
  type VehicleClass,
  type VehicleField,
  type VehicleMethod,
  type VehicleObject,
  type VehicleStep,
} from './vehicles.ts';

/**
 * What happened in a step of the vehicle family, as messages that each language phrases in its own
 * way. A call is told in two parts: where it found its method, and what the method did.
 */
export type VehicleNarration =
  | { readonly id: 'opened' }
  | {
      readonly id: 'built';
      readonly target: VehicleObject;
      readonly wheels: number;
      /** The fields that the subclass sets itself, after `Vehicle` has set its own. */
      readonly own: readonly VehicleField[];
    }
  /** The class of the object does not write the method, so the call found it in a class above. */
  | {
      readonly id: 'inherited';
      readonly target: VehicleObject;
      readonly method: VehicleMethod;
      readonly owner: VehicleClass;
    }
  /**
   * The class of the object writes the method itself. `replaces` is the class whose method of the
   * same name did not run, or `null` for a method that only this class has.
   */
  | {
      readonly id: 'own';
      readonly target: VehicleObject;
      readonly method: VehicleMethod;
      readonly replaces: VehicleClass | null;
    }
  /** The method of the class of the object called the one of a class above with `super`. */
  | {
      readonly id: 'super';
      readonly target: VehicleObject;
      readonly method: VehicleMethod;
      readonly base: VehicleClass;
    }
  | {
      readonly id: 'faster';
      readonly target: VehicleObject;
      readonly from: number;
      readonly to: number;
    }
  | { readonly id: 'top-speed'; readonly target: VehicleObject; readonly speed: number }
  | { readonly id: 'stopped'; readonly target: VehicleObject; readonly from: number }
  | { readonly id: 'standing'; readonly target: VehicleObject }
  | { readonly id: 'honked'; readonly target: VehicleObject; readonly sounds: readonly Sound[] }
  | { readonly id: 'loaded' | 'full'; readonly target: VehicleObject; readonly cargo: number }
  | {
      readonly id: 'no-such-method';
      readonly target: VehicleObject;
      readonly method: VehicleMethod;
    }
  /** Requests that the page never offers. The engine refuses them all the same. */
  | { readonly id: 'not-built' | 'built-already'; readonly target: VehicleObject };

export function narrateVehicles({
  command,
  outcome,
  state,
}: VehicleStep): readonly VehicleNarration[] {
  if (!command || !outcome) return [{ id: 'opened' }];
  const { target } = outcome;

  if (outcome.type === 'build') {
    return outcome.status === 'accepted'
      ? [{ id: 'built', target, wheels: WHEELS[target], own: OWN_FIELDS[CLASS_OF[target]] }]
      : [{ id: 'built-already', target }];
  }

  const { type, ran } = outcome;
  const cargo = state[target]?.cargo ?? 0;
  if (outcome.status === 'refused') {
    switch (outcome.reason) {
      case 'not-built':
        return [{ id: 'not-built', target }];
      case 'no-such-method':
        return [{ id: 'no-such-method', target, method: type }];
      case 'full':
        return [whereFound(target, type, ran), { id: 'full', target, cargo }];
    }
  }

  const where = whereFound(target, type, ran);
  const { change, sounds } = outcome;
  if (type === 'honk') {
    return [where, { id: 'honked', target, sounds: sounds.map(({ sound }) => sound) }];
  }
  if (!change) return [where];
  const { from, to } = change;
  switch (type) {
    case 'load':
      return [where, { id: 'loaded', target, cargo }];
    case 'brake':
      return [where, from > 0 ? { id: 'stopped', target, from } : { id: 'standing', target }];
    case 'accelerate':
      return [
        where,
        from < to ? { id: 'faster', target, from, to } : { id: 'top-speed', target, speed: to },
      ];
  }
}

/** Where a call found the method that ran first, and what that method did with the one above. */
function whereFound(
  target: VehicleObject,
  method: VehicleMethod,
  [found, base]: readonly VehicleClass[],
): VehicleNarration {
  if (!found) return { id: 'no-such-method', target, method };
  if (found !== CLASS_OF[target]) return { id: 'inherited', target, method, owner: found };
  if (base) return { id: 'super', target, method, base };
  return { id: 'own', target, method, replaces: overridden(found, method) };
}
