import type { Statement } from './statement.ts';

/**
 * A prepaid electricity meter, the second situation of the encapsulation lesson. Its rule: credit
 * only grows when somebody pays, so it always equals what was paid minus what was used.
 */
export interface MeterState {
  readonly credit: number;
  readonly paid: number;
  readonly used: number;
}

export const METER_OPERATIONS = ['top-up', 'use', 'set-credit'] as const;
export type MeterOperation = (typeof METER_OPERATIONS)[number];

export interface MeterCommand {
  readonly type: MeterOperation;
  readonly amount: number;
}

export const METER_START: MeterState = Object.freeze({ credit: 20, paid: 20, used: 0 });

/** The meter of the exercise. `top-up` and `use` check their amount, `set-credit` checks nothing. */
export function runMeter(state: MeterState, { type, amount }: MeterCommand): MeterState {
  const { credit, paid, used } = state;
  if (type === 'set-credit') return { credit: amount, paid, used };
  if (!Number.isSafeInteger(amount) || amount <= 0) return state;
  if (type === 'top-up') return { credit: credit + amount, paid: paid + amount, used };
  return amount > credit ? state : { credit: credit - amount, paid, used: used + amount };
}

export const keepsMeterRule = ({ credit, paid, used }: MeterState): boolean =>
  credit === paid - used;

export const meterStatement = ({ type, amount }: MeterCommand): Statement => ({
  kind: 'call',
  name: 'meter',
  method: type,
  values: [amount],
});
