import { COFFEE_RULES, type CoffeeObject, type CoffeeStep, type MachineStep } from './coffee.ts';

/**
 * What happened in a step of the coffee machines, as messages that each language phrases in its own
 * way. A button of the contract is told as its user sees it: a cup, or no cup. Only the program
 * that calls the steps itself is told by its steps, because it had to know them.
 */
export type CoffeeNarration =
  | { readonly id: 'opened'; readonly water: number }
  | { readonly id: 'brewed'; readonly target: CoffeeObject; readonly water: number }
  | { readonly id: 'empty'; readonly target: CoffeeObject }
  /** The program called the steps of the bean machine itself. */
  | { readonly id: 'by-hand'; readonly target: CoffeeObject }
  | { readonly id: 'no-such-step'; readonly target: CoffeeObject; readonly step: MachineStep }
  | {
      readonly id: 'filled' | 'full-already';
      readonly target: CoffeeObject;
      readonly water: number;
    };

export function narrateCoffee({ command, outcome }: CoffeeStep): readonly CoffeeNarration[] {
  if (!command || !outcome) return [{ id: 'opened', water: COFFEE_RULES.tank }];
  const { type, target } = command;

  if (outcome.status === 'refused' && outcome.reason === 'no-such-step') {
    return [{ id: 'no-such-step', target, step: outcome.failed }];
  }
  if (type === 'fill' && outcome.status === 'accepted') {
    const id = outcome.from === outcome.to ? 'full-already' : 'filled';
    return [{ id, target, water: outcome.to }];
  }
  const result: CoffeeNarration =
    outcome.status === 'accepted'
      ? { id: 'brewed', target, water: outcome.to }
      : { id: 'empty', target };
  return type === 'by-hand' ? [{ id: 'by-hand', target }, result] : [result];
}
