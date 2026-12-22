import { NO_CODE, type ExecutedCode, type Statement } from './statement.ts';
import { CLASS_OF, type VehicleClass, type VehicleMethod, type VehicleStep } from './vehicles.ts';

/**
 * The marked part of the class file with a method that a class writes itself. `Vehicle` keeps its
 * two methods for the speed together, because they share the speed and its helper.
 */
export function vehicleRegion(owner: VehicleClass, method: VehicleMethod): string {
  if (owner === 'Vehicle') return method === 'honk' ? 'vehicle-honk' : 'vehicle-speed';
  return `${owner.toLowerCase()}-${method}`;
}

/**
 * The program behind a recorded step. Building is one constructor call, and it marks the part of
 * the subclass, which starts with its constructor and has the name of the object. That constructor
 * hands the wheels to the one of `Vehicle` first. A call marks the method that ran first, wherever
 * it is written: for the car, `accelerate` is a part of `Vehicle`. A method that no class on the way
 * up writes runs no code at all.
 */
export function vehicleCode({ outcome }: VehicleStep): ExecutedCode {
  if (!outcome) return NO_CODE;
  const { target } = outcome;
  if (outcome.type === 'build') {
    const create: Statement = { kind: 'create', name: target, type: CLASS_OF[target], values: [] };
    return { statements: [create], region: outcome.status === 'accepted' ? target : null };
  }
  const isMissing = outcome.status === 'refused' && outcome.reason === 'no-such-method';
  const call: Statement = {
    kind: 'call',
    name: target,
    method: outcome.type,
    values: [],
    ...(isMissing && { isMissing: true }),
  };
  const [owner] = outcome.ran;
  return { statements: [call], region: owner ? vehicleRegion(owner, outcome.type) : null };
}
