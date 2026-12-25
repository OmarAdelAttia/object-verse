import type { SimulationEngine, Transition } from './engine.ts';
import type { TimelineStep } from './timeline.ts';

/** Simplified educational rules. They are not a model of real payments. */
export const PAYMENT_RULES = {
  /** The bill that the checkout asks for, in a currency that the lesson does not name. */
  bill: 18,
  /** Cash is handed over in notes of this value, as far as the money allows. */
  note: 10,
} as const;

/** The ways to pay: four from the start, and the instant transfer that the learner adds. */
export const PAYMENT_OBJECTS = ['card', 'cash', 'wallet', 'transfer', 'instant'] as const;
export type PaymentObject = (typeof PAYMENT_OBJECTS)[number];

/** The objects that the program creates before anything happens. */
export const OPENING_PAYMENTS = ['card', 'cash', 'wallet', 'transfer'] as const;

export const PAYMENT_CLASSES = [
  'Card',
  'Cash',
  'Wallet',
  'BankTransfer',
  'InstantTransfer',
] as const;
export type PaymentClass = (typeof PAYMENT_CLASSES)[number];

/** The class of each object. */
export const PAYMENT_CLASS_OF = {
  card: 'Card',
  cash: 'Cash',
  wallet: 'Wallet',
  transfer: 'BankTransfer',
  instant: 'InstantTransfer',
} as const satisfies Readonly<Record<PaymentObject, PaymentClass>>;

/**
 * The class that a class extends. Four classes only implement the interface `PaymentMethod`, which
 * writes no code. The instant transfer is a kind of bank transfer.
 */
export const PAYMENT_BASE_OF: Readonly<Record<PaymentClass, PaymentClass | null>> = {
  Card: null,
  Cash: null,
  Wallet: null,
  BankTransfer: null,
  InstantTransfer: 'BankTransfer',
};

/** The money that each object starts with. */
export const STARTING_MONEY: Readonly<Record<PaymentObject, number>> = {
  card: 40,
  cash: 30,
  wallet: 25,
  transfer: 60,
  instant: 60,
};

/**
 * What a `pay` method answers. Each class answers in its own words, also when it says no: the bank
 * approves or declines a card, cash is handed over with change or is short, the phone wallet pays or
 * is too low, and a bank transfer is pending, or arrives at once when it is an instant transfer.
 */
export const PAYMENT_ANSWERS: Readonly<
  Record<PaymentClass, { readonly yes: PaymentAnswer; readonly no: PaymentAnswer }>
> = {
  Card: { yes: 'approved', no: 'declined' },
  Cash: { yes: 'change', no: 'short' },
  Wallet: { yes: 'paid', no: 'low' },
  BankTransfer: { yes: 'pending', no: 'refused' },
  InstantTransfer: { yes: 'arrived', no: 'refused' },
};

export type PaymentAnswer =
  'approved' | 'declined' | 'change' | 'short' | 'paid' | 'low' | 'pending' | 'arrived' | 'refused';

/** The complete, immutable state of one way to pay at one moment. */
export interface PaymentSnapshot {
  /** Money in the account, in the purse or on the phone. */
  readonly money: number;
}

/** The instant transfer is `null` until the learner adds it. */
export type PaymentsState = Readonly<Record<PaymentObject, PaymentSnapshot | null>>;

/** `pay` hands an object to the checkout, which calls its `pay`. `add` creates a missing object. */
export interface PaymentCommand {
  readonly type: 'pay' | 'add';
  readonly target: PaymentObject;
}

/** A call of `pay` that reached a method. */
interface PayCall {
  readonly type: 'pay';
  readonly target: PaymentObject;
  /** The class whose `pay` ran. Every class writes one, so it is the class of the object. */
  readonly owner: PaymentClass;
  /** The class above whose `pay` did not run, because the class of the object overrides it. */
  readonly overrides: PaymentClass | null;
  readonly answer: PaymentAnswer;
  /** The money of the object before and after the call. Equal when it said no. */
  readonly from: number;
  readonly to: number;
  /** What cash handed over in notes, which is more than the bill when change comes back. */
  readonly handed: number | null;
  /** What `pay` returns in the programs of the lesson, word for word in Python and TypeScript. */
  readonly returned: string;
}

export type PaymentOutcome =
  | { readonly status: 'accepted'; readonly type: 'add'; readonly target: PaymentObject }
  /** Each place holds one object, and the page offers adding only for an empty one. */
  | {
      readonly status: 'refused';
      readonly type: 'add';
      readonly target: PaymentObject;
      readonly reason: 'added-already';
    }
  | (PayCall & { readonly status: 'accepted' })
  /** The method ran and said no, because the money is not enough for the bill. */
  | (PayCall & { readonly status: 'refused'; readonly reason: 'not-enough' })
  /** Guards the engine. The page offers paying only with an object that exists. */
  | {
      readonly status: 'refused';
      readonly type: 'pay';
      readonly target: PaymentObject;
      readonly reason: 'not-added';
    };

export type PaymentStep = TimelineStep<PaymentsState, PaymentCommand, PaymentOutcome>;

/** The class above whose `pay` a class replaces, or `null` for a class that extends none. */
export const overriddenPay = (owner: PaymentClass): PaymentClass | null => PAYMENT_BASE_OF[owner];

/**
 * What cash hands over for a bill: the next multiple of the note, or all its money if that is less.
 * Python and TypeScript round up in the same way.
 */
export function handedFor(bill: number, money: number): number {
  const { note } = PAYMENT_RULES;
  return Math.min(Math.ceil(bill / note) * note, money);
}

/** What `pay` returns in the programs of the lesson for each answer but the change of cash. */
const RETURNED: Readonly<Record<Exclude<PaymentAnswer, 'change'>, string>> = {
  approved: 'approved',
  declined: 'declined',
  short: 'not enough cash',
  paid: 'paid by phone',
  low: 'top up first',
  pending: 'pending',
  arrived: 'arrived',
  refused: 'refused',
};

/**
 * What `pay` returns in the programs of the lesson for an answer, the same in Python and
 * TypeScript. Cash names the notes that it handed over and the change, so it needs `handed`.
 */
export function payReturned(answer: PaymentAnswer, handed: number | null): string {
  if (answer !== 'change') return RETURNED[answer];
  if (handed === null) throw new Error('Cash that pays hands over notes');
  return `handed ${String(handed)}, change ${String(handed - PAYMENT_RULES.bill)}`;
}

const START: PaymentsState = Object.freeze(
  Object.fromEntries(
    PAYMENT_OBJECTS.map((target) => [
      target,
      (OPENING_PAYMENTS as readonly PaymentObject[]).includes(target)
        ? Object.freeze({ money: STARTING_MONEY[target] })
        : null,
    ]),
  ) as Record<PaymentObject, PaymentSnapshot | null>,
);

/**
 * A checkout that asks every way to pay for the same bill with the same call. It never asks which
 * kind of object it got: the object decides what `pay` does, and each class writes its own.
 */
export class PaymentEngine implements SimulationEngine<
  PaymentsState,
  PaymentCommand,
  PaymentOutcome
> {
  readonly initialState: PaymentsState = START;

  execute(
    state: PaymentsState,
    command: PaymentCommand,
  ): Transition<PaymentsState, PaymentOutcome> {
    const { type, target } = command;
    const payment = state[target];

    if (type === 'add') {
      if (payment) {
        return { state, outcome: { status: 'refused', type, target, reason: 'added-already' } };
      }
      return {
        state: withMoney(state, target, STARTING_MONEY[target]),
        outcome: { status: 'accepted', type, target },
      };
    }

    if (!payment)
      return { state, outcome: { status: 'refused', type, target, reason: 'not-added' } };

    const { bill } = PAYMENT_RULES;
    const owner = PAYMENT_CLASS_OF[target];
    const { yes, no } = PAYMENT_ANSWERS[owner];
    const from = payment.money;
    const call = { type, target, owner, overrides: overriddenPay(owner), from } as const;
    // Every way to pay says no in the same situation: when its money does not cover the bill.
    if (bill > from) {
      return {
        state,
        outcome: {
          ...call,
          status: 'refused',
          reason: 'not-enough',
          answer: no,
          to: from,
          handed: null,
          returned: payReturned(no, null),
        },
      };
    }
    const handed = owner === 'Cash' ? handedFor(bill, from) : null;
    return {
      state: withMoney(state, target, from - bill),
      outcome: {
        ...call,
        status: 'accepted',
        answer: yes,
        to: from - bill,
        handed,
        returned: payReturned(yes, handed),
      },
    };
  }
}

// Each step keeps a frozen state, as in the other lessons, so that recorded history cannot be
// edited.
const withMoney = (state: PaymentsState, target: PaymentObject, money: number): PaymentsState =>
  Object.freeze({ ...state, [target]: Object.freeze({ money }) });

/** Guards data from outside the program, such as a saved session. */
export function isPaymentCommand(value: unknown): value is PaymentCommand {
  if (typeof value !== 'object' || value === null) return false;
  const { type, target } = value as Partial<Record<keyof PaymentCommand, unknown>>;
  return (type === 'pay' || type === 'add') && PAYMENT_OBJECTS.some((object) => object === target);
}
