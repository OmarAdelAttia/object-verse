import type { LanguageAdapter } from '@objectverse/language-adapters';
import {
  HAS_PUBLIC_STEPS,
  MACHINE_STEPS,
  type CoffeeCommand,
  type CoffeeObject,
  type CoffeeStep,
  type MachineStep,
} from '@objectverse/simulation-engine';

/** What happened to one step of a machine: it ran, it failed, or the machine never got to it. */
export type StepResult = 'pass' | 'fail' | 'skip';

/**
 * What the lamps inside a machine showed in a step, in the order of its steps, or `null` if the
 * step did not try to brew with it. Filling the tank runs no step. Only the pump can fail, when the
 * tank is empty. A program that calls a step the machine does not offer stops before any step runs.
 */
export function lampsOf(
  { command, outcome }: CoffeeStep,
  object: CoffeeObject,
): readonly StepResult[] | null {
  if (command?.target !== object || command.type === 'fill' || !outcome) return null;
  return MACHINE_STEPS[object].map((step): StepResult => {
    if (outcome.ran.some((ran) => ran === step)) return 'pass';
    const isFailed =
      outcome.status === 'refused' && outcome.reason === 'no-water' && outcome.failed === step;
    return isFailed ? 'fail' : 'skip';
  });
}

/**
 * What the keys on the plate of a machine showed. They light up only when a program called the
 * steps itself, and only a machine with public steps has keys.
 */
export function keysOf(step: CoffeeStep, object: CoffeeObject): readonly StepResult[] | null {
  return step.command?.type === 'by-hand' && HAS_PUBLIC_STEPS[object]
    ? lampsOf(step, object)
    : null;
}

/** The step that a program asked for and the machine does not offer, if this step had one. */
export function missingStepOf({ outcome }: CoffeeStep, object: CoffeeObject): MachineStep | null {
  return outcome?.status === 'refused' &&
    outcome.reason === 'no-such-step' &&
    outcome.target === object
    ? outcome.failed
    : null;
}

export type Screen =
  | { readonly kind: 'ready' | 'coffee' | 'no-water' | 'filled' }
  | { readonly kind: 'no-such-step'; readonly step: MachineStep };

/** What the screen of a machine says after a step. A machine that was not asked is ready. */
export function screenOf({ command, outcome }: CoffeeStep, object: CoffeeObject): Screen {
  if (command?.target !== object || !outcome) return { kind: 'ready' };
  if (outcome.status === 'refused') {
    return outcome.reason === 'no-water'
      ? { kind: 'no-water' }
      : { kind: 'no-such-step', step: outcome.failed };
  }
  return { kind: command.type === 'fill' ? 'filled' : 'coffee' };
}

/**
 * A step as code names it: `grind()`, or for a private step `_pierce()` in Python and `#pierce()`
 * in TypeScript.
 */
export function stepCode(adapter: LanguageAdapter, step: MachineStep, isPrivate: boolean): string {
  const prefix = isPrivate ? { python: '_', typescript: '#' }[adapter.id] : '';
  return `${prefix}${adapter.identifier(step)}()`;
}

/** A button of the contract as code calls it, such as `beans.brew()`. */
export const requestCode = (adapter: LanguageAdapter, { type, target }: CoffeeCommand): string =>
  `${adapter.identifier(target)}.${adapter.identifier(type)}()`;
