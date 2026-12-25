import {
  PAYMENT_RULES,
  type PaymentAnswer,
  type PaymentClass,
  type PaymentObject,
  type PaymentStep,
} from './payments.ts';

/**
 * What happened in a step of the checkout, as messages that each language phrases in its own way. A
 * payment is told in two parts: whose `pay` ran, and what it answered.
 */
export type PaymentNarration =
  | { readonly id: 'opened'; readonly bill: number }
  /** The class of the object writes `pay` itself and overrides none. */
  | { readonly id: 'own'; readonly target: PaymentObject }
  /** The class of the object writes `pay` itself, and the `pay` of `base` did not run. */
  | { readonly id: 'overrides'; readonly target: PaymentObject; readonly base: PaymentClass }
  /** The money covered the bill. `left` is what the object has afterwards. */
  | {
      readonly id: Extract<PaymentAnswer, 'approved' | 'paid' | 'pending' | 'arrived'>;
      readonly bill: number;
      readonly left: number;
    }
  /** Cash handed over more than the bill and took the change back. */
  | {
      readonly id: 'change';
      readonly handed: number;
      readonly change: number;
      readonly left: number;
    }
  /** The object said no in its own words. `money` is what it has, which is less than the bill. */
  | {
      readonly id: Extract<PaymentAnswer, 'declined' | 'short' | 'low' | 'refused'>;
      readonly target: PaymentObject;
      readonly money: number;
    }
  | { readonly id: 'added'; readonly target: PaymentObject }
  /** Requests that the page never offers. The engine refuses them all the same. */
  | { readonly id: 'not-added' | 'added-already'; readonly target: PaymentObject };

export function narratePayments({ command, outcome }: PaymentStep): readonly PaymentNarration[] {
  if (!command || !outcome) return [{ id: 'opened', bill: PAYMENT_RULES.bill }];
  const { target } = outcome;

  if (outcome.type === 'add') {
    return outcome.status === 'accepted'
      ? [{ id: 'added', target }]
      : [{ id: 'added-already', target }];
  }
  if (outcome.status === 'refused' && outcome.reason === 'not-added') {
    return [{ id: 'not-added', target }];
  }

  const { overrides, answer, from, to, handed } = outcome;
  const where: PaymentNarration = overrides
    ? { id: 'overrides', target, base: overrides }
    : { id: 'own', target };
  const { bill } = PAYMENT_RULES;
  switch (answer) {
    case 'approved':
    case 'paid':
    case 'pending':
    case 'arrived':
      return [where, { id: answer, bill, left: to }];
    case 'change': {
      const given = handed ?? bill;
      return [where, { id: 'change', handed: given, change: given - bill, left: to }];
    }
    case 'declined':
    case 'short':
    case 'low':
    case 'refused':
      return [where, { id: answer, target, money: from }];
  }
}
