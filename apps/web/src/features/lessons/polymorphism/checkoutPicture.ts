import type { LanguageAdapter } from '@objectverse/language-adapters';
import {
  PAYMENT_BASE_OF,
  PAYMENT_CLASSES,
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
 * extends none: `extends BankTransfer`, `InstantTransfer(BankTransfer)` in Python, or
 * `InstantTransfer extends BankTransfer` in Java.
 */
export function baseCode({ syntax }: LanguageAdapter, owner: PaymentClass): string | null {
  const base = PAYMENT_BASE_OF[owner];
  return base ? syntax.extendsClause(owner, base) : null;
}

/**
 * A `pay` method as its class writes it. A language may mark the one that replaces a method of the
 * class above, as TypeScript does with `override`, and the one that a class below replaces, as C#
 * does with `virtual`.
 */
export function payCode(adapter: LanguageAdapter, owner: PaymentClass | null): string {
  const pay = `${adapter.member('pay')}(amount)`;
  if (!owner) return pay;
  if (PAYMENT_BASE_OF[owner]) return adapter.syntax.overriding(pay);
  const isReplaced = PAYMENT_CLASSES.some((other) => PAYMENT_BASE_OF[other] === owner);
  return isReplaced ? adapter.syntax.overridable(pay) : pay;
}

/** The one line in the checkout, the same for every way to pay. */
export const checkoutLine = (adapter: LanguageAdapter): string =>
  `return payment.${adapter.member('pay')}(bill)${adapter.syntax.statementEnd}`;

/** A button as code writes it: `checkout(card, 18)`, or the constructor that adds a way to pay. */
export function requestCode(adapter: LanguageAdapter, { type, target }: PaymentCommand): string {
  if (type === 'pay')
    return `${adapter.member('checkout')}(${adapter.identifier(target)}, ${String(PAYMENT_RULES.bill)})`;
  return adapter.syntax.construct(PAYMENT_CLASS_OF[target], String(STARTING_MONEY[target]));
}
