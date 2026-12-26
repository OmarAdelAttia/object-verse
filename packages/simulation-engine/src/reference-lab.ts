import type { SimulationEngine, Transition } from './engine.ts';
import type { Statement } from './statement.ts';

/**
 * Two phones and the names that refer to them. The lab separates two ideas beginners often merge:
 * a name is not an object, and several names can refer to one object.
 */
export type PhoneId = 'phone-1' | 'phone-2';
export const PHONE_NAMES = ['phone-a', 'phone-b', 'work-phone'] as const;
export type PhoneName = (typeof PHONE_NAMES)[number];

export interface PhoneSnapshot {
  readonly id: PhoneId;
  readonly ringing: boolean;
  readonly callsReceived: number;
}

export interface ReferenceLabState {
  readonly phones: readonly PhoneSnapshot[];
  readonly bindings: Readonly<Partial<Record<PhoneName, PhoneId>>>;
}

export type ReferenceLabCommand =
  | { readonly type: 'call'; readonly name: PhoneName }
  | { readonly type: 'bind'; readonly name: PhoneName; readonly sameAs: PhoneName }
  | { readonly type: 'hang-up' };

export type ReferenceLabOutcome =
  | { readonly status: 'ringing'; readonly name: PhoneName; readonly phoneId: PhoneId }
  | { readonly status: 'bound'; readonly name: PhoneName; readonly phoneId: PhoneId }
  | { readonly status: 'quiet' }
  | { readonly status: 'unbound-name'; readonly name: PhoneName };

export class ReferenceLabEngine implements SimulationEngine<
  ReferenceLabState,
  ReferenceLabCommand,
  ReferenceLabOutcome
> {
  readonly initialState: ReferenceLabState = {
    phones: [
      { id: 'phone-1', ringing: false, callsReceived: 0 },
      { id: 'phone-2', ringing: false, callsReceived: 0 },
    ],
    bindings: { 'phone-a': 'phone-1', 'phone-b': 'phone-2' },
  };

  execute(
    state: ReferenceLabState,
    command: ReferenceLabCommand,
  ): Transition<ReferenceLabState, ReferenceLabOutcome> {
    switch (command.type) {
      case 'call': {
        const phoneId = state.bindings[command.name];
        if (!phoneId) return { state, outcome: { status: 'unbound-name', name: command.name } };
        const phones = state.phones.map((phone) =>
          phone.id === phoneId
            ? { ...phone, ringing: true, callsReceived: phone.callsReceived + 1 }
            : { ...phone, ringing: false },
        );
        return {
          state: { ...state, phones },
          outcome: { status: 'ringing', name: command.name, phoneId },
        };
      }
      case 'bind': {
        const phoneId = state.bindings[command.sameAs];
        if (!phoneId) return { state, outcome: { status: 'unbound-name', name: command.sameAs } };
        return {
          state: { ...state, bindings: { ...state.bindings, [command.name]: phoneId } },
          outcome: { status: 'bound', name: command.name, phoneId },
        };
      }
      case 'hang-up':
        return {
          state: { ...state, phones: state.phones.map((phone) => ({ ...phone, ringing: false })) },
          outcome: { status: 'quiet' },
        };
    }
  }
}

export function namesFor(state: ReferenceLabState, phoneId: PhoneId): readonly PhoneName[] {
  return PHONE_NAMES.filter((name) => state.bindings[name] === phoneId);
}

export function phoneStatement(command: ReferenceLabCommand): Statement | null {
  switch (command.type) {
    case 'call':
      return { kind: 'call', name: command.name, method: 'ring', values: [] };
    case 'bind':
      return { kind: 'alias', name: command.name, sameAs: command.sameAs, type: 'Phone' };
    case 'hang-up':
      return null;
  }
}
