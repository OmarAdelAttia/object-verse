import type { Statement } from './statement.ts';

/**
 * A switch on the wall and the bulb in a lamp, the second situation of the abstraction lesson. The
 * switch promises light while it is on, and it does not know which bulb is in the lamp.
 */
export const BULBS = ['filament', 'led', 'smart'] as const;
export type Bulb = (typeof BULBS)[number];

/** The classes of the bulbs, as the program of the lesson names them. */
export const BULB_CLASSES: Readonly<Record<Bulb, string>> = {
  filament: 'FilamentBulb',
  led: 'LedBulb',
  smart: 'SmartBulb',
};

export interface SwitchState {
  readonly bulb: Bulb;
  readonly isOn: boolean;
  /** How often the bulb has been switched on since it was screwed in. */
  readonly switchedOn: number;
}

export type SwitchCommand =
  { readonly type: 'flip' } | { readonly type: 'screw-in'; readonly bulb: Bulb };

export const SWITCH_START: SwitchState = Object.freeze({
  bulb: 'filament',
  isOn: false,
  switchedOn: 0,
});

/** A new bulb is screwed in with the switch off, as anybody would do it. */
export function runSwitch(state: SwitchState, command: SwitchCommand): SwitchState {
  if (command.type === 'screw-in') return { bulb: command.bulb, isOn: false, switchedOn: 0 };
  const isOn = !state.isOn;
  return { ...state, isOn, switchedOn: state.switchedOn + (isOn ? 1 : 0) };
}

/**
 * Whether the lamp gives light. Every bulb keeps the promise of the switch except the smart one,
 * which lights only at every second switch-on.
 */
export const isLit = ({ bulb, isOn, switchedOn }: SwitchState): boolean =>
  isOn && (bulb !== 'smart' || switchedOn % 2 === 0);

/** The line that a command runs. The switch only ever asks the bulb for light, or for none. */
export function switchStatement(command: SwitchCommand, after: SwitchState): Statement {
  return command.type === 'screw-in'
    ? { kind: 'create', name: 'bulb', type: BULB_CLASSES[command.bulb], values: [] }
    : { kind: 'call', name: 'bulb', method: 'light', values: [after.isOn] };
}
