import {
  total,
  type BankObject,
  type BankRefusal,
  type BankStep,
} from '@objectverse/simulation-engine';

/** The classes of the two objects, as the code panel shows them. */
export const CLASS_NAMES: Readonly<Record<BankObject, string>> = {
  box: 'CashBox',
  account: 'BankAccount',
};

/** The checks of the cash machine, in the order in which `withdraw` asks them. */
export const CHECKS = ['positive', 'limit', 'covered'] as const;
export type Check = (typeof CHECKS)[number];
export type CheckResult = 'pass' | 'fail' | 'skip';

const FAILED_CHECK: Readonly<Record<Exclude<BankRefusal, 'read-only'>, Check>> = {
  'invalid-amount': 'positive',
  'over-limit': 'limit',
  insufficient: 'covered',
};

/**
 * What the checks of the cash machine showed in a step, in the order of `CHECKS`, or `null` if the
 * step did not ask the cash machine. A deposit asks only the first check. An assignment reaches
 * none, because the language refuses it before any method runs. After a failed check, the method
 * returns at once, so later checks are not asked.
 */
export function checksOf({ command, outcome }: BankStep): readonly CheckResult[] | null {
  if (command?.target !== 'account' || !outcome) return null;
  const asked = { write: 0, deposit: 1, withdraw: CHECKS.length }[command.type];
  const failed =
    outcome.status === 'refused' && outcome.reason !== 'read-only'
      ? CHECKS.indexOf(FAILED_CHECK[outcome.reason])
      : CHECKS.length;
  return CHECKS.map((_, index): CheckResult => {
    if (index >= asked || index > failed) return 'skip';
    return index === failed ? 'fail' : 'pass';
  });
}

export type Screen =
  | { readonly kind: 'ready' }
  | { readonly kind: 'deposit' | 'withdraw'; readonly amount: number }
  | { readonly kind: 'refused'; readonly reason: BankRefusal };

/** What the screen of the cash machine says after a step. */
export function screenOf({ command, outcome }: BankStep): Screen {
  if (command?.target !== 'account' || !outcome) return { kind: 'ready' };
  if (outcome.status === 'refused') return { kind: 'refused', reason: outcome.reason };
  return { kind: command.type === 'deposit' ? 'deposit' : 'withdraw', amount: command.amount };
}

const NOTE_VALUE = 100;
const MOST_NOTES = 6;

/**
 * How many notes the picture of the cash box shows. They stand for the money that really went in
 * and out, which is what its list adds up to. Writing a new balance changes the number on the box,
 * but it adds no note.
 */
export const notesIn = (history: readonly number[]): number =>
  Math.min(MOST_NOTES, Math.max(0, Math.ceil(total(history) / NOTE_VALUE)));
