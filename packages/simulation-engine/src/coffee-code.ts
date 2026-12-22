import { BY_HAND_STEPS, type CoffeeObject, type CoffeeStep } from './coffee.ts';
import type { ExecutedCode, Statement } from './statement.ts';

/** The classes of the two objects, as the code panel shows them. */
export const COFFEE_CLASSES: Readonly<Record<CoffeeObject, string>> = {
  beans: 'BeanMachine',
  capsules: 'CapsuleMachine',
};

/** The variables of the program and the classes they hold. */
const OPENING: readonly Statement[] = [
  { kind: 'create', name: 'beans', type: COFFEE_CLASSES.beans, values: [] },
  { kind: 'create', name: 'capsules', type: COFFEE_CLASSES.capsules, values: [] },
];

/** The marked parts of the class file have the same prefix for each machine. */
const PREFIX: Readonly<Record<CoffeeObject, string>> = { beans: 'bean', capsules: 'capsule' };

/**
 * The program behind a recorded step. Both machines exist from the start, so the first step is
 * the two constructor calls, which run in two classes at once and mark neither. A button of the
 * contract is one call. By hand, the program calls the steps of the bean machine one by one, and on
 * the capsule machine it stops at the first one, which that class does not offer.
 */
export function coffeeCode({ command, outcome }: CoffeeStep): ExecutedCode {
  if (!command) return { statements: OPENING, region: null };
  const { type, target } = command;
  const prefix = PREFIX[target];

  if (type === 'by-hand') {
    const statements: readonly Statement[] =
      outcome?.status === 'refused' && outcome.reason === 'no-such-step'
        ? [{ kind: 'call', name: target, method: outcome.failed, values: [], isMissing: true }]
        : BY_HAND_STEPS.map((method) => ({ kind: 'call', name: target, method, values: [] }));
    return { statements, region: `${prefix}-steps` };
  }
  return {
    statements: [{ kind: 'call', name: target, method: type, values: [] }],
    // Filling belongs to the tank, which the first part of each class keeps.
    region: type === 'brew' ? `${prefix}-brew` : `${prefix}-machine`,
  };
}
