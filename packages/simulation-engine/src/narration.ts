import { carLetter, type PaintColor } from './car.ts';
import type { FactoryRefusal, FactoryStep, FieldChange } from './car-factory.ts';

/**
 * The text representation of the simulation: what a transcript prints and a screen reader hears.
 *
 * It produces message descriptors instead of sentences so that each language can phrase them
 * naturally. It is derived from the same step the animation draws, so the two cannot disagree.
 */
export type NarrationMessage =
  | { readonly id: 'blueprint' }
  | { readonly id: 'manufactured'; readonly car: string; readonly color: PaintColor }
  | { readonly id: 'removed'; readonly car: string }
  | { readonly id: 'started'; readonly car: string }
  | { readonly id: 'switched-off'; readonly car: string }
  | { readonly id: 'color-changed'; readonly car: string; from: PaintColor; to: PaintColor }
  | { readonly id: 'speed-changed'; readonly car: string; from: number; to: number }
  | { readonly id: 'fuel-changed'; readonly car: string; from: number; to: number }
  | { readonly id: 'refused'; readonly car: string | null; readonly reason: FactoryRefusal }
  | { readonly id: 'unaffected'; readonly cars: readonly string[] };

export function narrate(step: FactoryStep): readonly NarrationMessage[] {
  const { command, outcome, state } = step;
  if (!command || !outcome) return [{ id: 'blueprint' }];

  if (outcome.status === 'refused') {
    const car = outcome.serial === null ? null : carLetter(outcome.serial);
    return [{ id: 'refused', car, reason: outcome.reason }];
  }

  const car = carLetter(outcome.serial);
  const others = unaffectedCars(step);
  const unaffected: readonly NarrationMessage[] =
    others.length > 0 ? [{ id: 'unaffected', cars: others }] : [];

  if (command.type === 'manufacture') {
    const color = state.cars.find(({ id }) => id === outcome.carId)?.color;
    return color ? [{ id: 'manufactured', car, color }, ...unaffected] : unaffected;
  }
  if (command.type === 'remove') return [{ id: 'removed', car }, ...unaffected];
  return [...outcome.changes.map((change) => narrateChange(car, change)), ...unaffected];
}

/** Letters of the cars an accepted step left exactly as they were. */
export function unaffectedCars({ outcome, state }: FactoryStep): readonly string[] {
  if (outcome?.status !== 'accepted') return [];
  return state.cars.filter(({ id }) => id !== outcome.carId).map(({ serial }) => carLetter(serial));
}

function narrateChange(car: string, change: FieldChange): NarrationMessage {
  switch (change.field) {
    case 'engineOn':
      return { id: change.to ? 'started' : 'switched-off', car };
    case 'color':
      return { id: 'color-changed', car, from: change.from, to: change.to };
    case 'speed':
      return { id: 'speed-changed', car, from: change.from, to: change.to };
    case 'fuel':
      return { id: 'fuel-changed', car, from: change.from, to: change.to };
  }
}
