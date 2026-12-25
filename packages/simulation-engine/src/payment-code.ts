import {
  OPENING_PAYMENTS,
  PAYMENT_CLASS_OF,
  PAYMENT_RULES,
  STARTING_MONEY,
  type PaymentClass,
  type PaymentStep,
} from './payments.ts';
import type { ExecutedCode, Statement } from './statement.ts';

/** The four ways to pay exist before anything happens, each with its money. */
export const PAYMENT_OPENING: readonly Statement[] = OPENING_PAYMENTS.map((target) => ({
  kind: 'create',
  name: target,
  type: PAYMENT_CLASS_OF[target],
  values: [STARTING_MONEY[target]],
}));

/** The marked parts of the class file start with the same word for each class. */
const PREFIX: Readonly<Record<PaymentClass, string>> = {
  Card: 'card',
  Cash: 'cash',
  Wallet: 'wallet',
  BankTransfer: 'transfer',
  InstantTransfer: 'instant',
};

/** The marked part with the `pay` that a class writes itself, such as `card-pay`. */
export const payRegion = (owner: PaymentClass): string => `${PREFIX[owner]}-pay`;

/**
 * The program behind a recorded step. Paying hands an object to the checkout, `checkout(card, 18)`,
 * and marks the `pay` that ran, which is always the one of the class of the object. Adding the
 * instant transfer is one constructor call. It marks the part of its class, whose first line says
 * that it extends `BankTransfer`. Requests that the page never offers mark nothing.
 */
export function paymentCode({ command, outcome }: PaymentStep): ExecutedCode {
  if (!command || !outcome) return { statements: PAYMENT_OPENING, region: null };
  const { target } = outcome;
  const owner = PAYMENT_CLASS_OF[target];
  const isAccepted = outcome.status === 'accepted';
  if (outcome.type === 'add') {
    const create: Statement = {
      kind: 'create',
      name: target,
      type: owner,
      values: [STARTING_MONEY[target]],
    };
    return { statements: [create], region: isAccepted ? PREFIX[owner] : null };
  }
  const pay: Statement = {
    kind: 'function',
    name: 'checkout',
    objects: [target],
    values: [PAYMENT_RULES.bill],
  };
  // A method that said no ran all the same. Only a missing object runs no method.
  const ran = isAccepted || outcome.reason === 'not-enough';
  return { statements: [pay], region: ran ? payRegion(owner) : null };
}
