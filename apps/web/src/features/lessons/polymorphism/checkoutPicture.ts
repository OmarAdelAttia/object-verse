import type { LanguageAdapter } from '@objectverse/language-adapters';
import {
  PAYMENT_BASE_OF,
  PAYMENT_CLASS_OF,
  PAYMENT_RULES,
  STARTING_MONEY,
  type PaymentClass,
  type PaymentCommand,
  type PaymentOutcome,
  type PaymentStep,
} from '@objectverse/simulation-engine';

/**
 * A payment plays in five beats, and each part keeps what it shows afterwards, so the order can
 * still be read when the movement is over or when there is none: the checkout asks for the bill,
 * the object that was handed over is asked, its own `pay` runs, its money changes or it says no,
 * and the receipt prints what `pay` answered.
 */
export const BEATS = { ask: 0, call: 1, ran: 2, effect: 3, receipt: 4 } as const;

/** A request that reached a `pay` method, which answered yes or no. */
export type PayOutcome = Extract<PaymentOutcome, { readonly owner: PaymentClass }>;

/** The payment of a step, or `null` before the first one, after adding, and for a missing object. */
export const paymentOf = ({ outcome }: PaymentStep): PayOutcome | null =>
  outcome && 'owner' in outcome ? outcome : null;

/**
 * How a class names the class that it extends, as its first line does, or `null` for a class that
 * extends none: `extends BankTransfer`, or `InstantTransfer(BankTransfer)` in Python.
 */
export function baseCode({ id }: LanguageAdapter, owner: PaymentClass): string | null {
  const base = PAYMENT_BASE_OF[owner];
  if (!base) return null;
  return id === 'python' ? `${owner}(${base})` : `extends ${base}`;
}

/** A `pay` method as its class writes it. TypeScript marks the one that replaces a method above. */
export function payCode({ id }: LanguageAdapter, owner: PaymentClass | null): string {
  if (id === 'python') return 'pay(amount)';
  return owner && PAYMENT_BASE_OF[owner] ? 'override pay(amount)' : 'pay(amount)';
}

/** The one line in the checkout, the same for every way to pay. */
export const checkoutLine = ({ id }: LanguageAdapter): string =>
  id === 'python' ? 'return payment.pay(bill)' : 'return payment.pay(bill);';

/** A button as code writes it: `checkout(card, 18)`, or the constructor that adds a way to pay. */
export function requestCode(adapter: LanguageAdapter, { type, target }: PaymentCommand): string {
  if (type === 'pay')
    return `checkout(${adapter.identifier(target)}, ${String(PAYMENT_RULES.bill)})`;
  const call = `${PAYMENT_CLASS_OF[target]}(${String(STARTING_MONEY[target])})`;
  return adapter.id === 'python' ? call : `new ${call}`;
}
