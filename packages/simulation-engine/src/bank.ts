import type { SimulationEngine, Transition } from './engine.ts';
import type { TimelineStep } from './timeline.ts';

/** Simplified educational rules. They are not a model of a real bank. */
export const BANK_RULES = {
  openingBalance: 100,
  /** The most that one withdrawal may take. */
  withdrawalLimit: 500,
  /** Larger amounts are not accepted as commands, so that every number stays readable. */
  largestAmount: 1_000_000,
} as const;

/** The two objects of the lesson: one with open data, one that guards its own rules. */
export const BANK_OBJECTS = ['box', 'account'] as const;
export type BankObject = (typeof BANK_OBJECTS)[number];

export const BANK_OPERATIONS = ['write', 'deposit', 'withdraw'] as const;
/** `write` assigns the balance directly. The others are method calls. */
export type BankOperation = (typeof BANK_OPERATIONS)[number];

/** The complete, immutable state of one object at one moment. */
export interface LedgerSnapshot {
  readonly balance: number;
  /**
   * Every change that went through a method, as a signed amount, the opening balance first. While
   * the rules hold, it adds up to the balance.
   */
  readonly history: readonly number[];
}

export interface BankState {
  readonly box: LedgerSnapshot;
  readonly account: LedgerSnapshot;
}

export interface BankCommand {
  readonly type: BankOperation;
  readonly target: BankObject;
  readonly amount: number;
}

export type BankRefusal = 'read-only' | 'invalid-amount' | 'over-limit' | 'insufficient';

export type BankOutcome =
  | {
      readonly status: 'accepted';
      readonly target: BankObject;
      readonly from: number;
      readonly to: number;
    }
  | { readonly status: 'refused'; readonly target: BankObject; readonly reason: BankRefusal };

export type BankStep = TimelineStep<BankState, BankCommand, BankOutcome>;

/** The rules of the lesson that an object with open data can break. */
export type BrokenRule = 'below-zero' | 'history';

/** Which rules a state breaks. The account never breaks one, the cash box easily. */
export function brokenRules({ balance, history }: LedgerSnapshot): readonly BrokenRule[] {
  const broken: BrokenRule[] = [];
  if (balance < 0) broken.push('below-zero');
  if (balance !== total(history)) broken.push('history');
  return broken;
}

export const total = (history: readonly number[]): number =>
  history.reduce((sum, amount) => sum + amount, 0);

/** A positive whole number, which is what deposits and withdrawals of the account accept. */
export const isValidAmount = (amount: number): boolean =>
  Number.isSafeInteger(amount) && amount > 0;

export type BankResponse =
  { readonly accepted: true } | { readonly accepted: false; readonly reason: BankRefusal };

const ACCEPTED: BankResponse = { accepted: true };
const refuse = (reason: BankRefusal): BankResponse => ({ accepted: false, reason });

/**
 * An account that protects its rules: the balance is never below zero, it always equals what the
 * history adds up to, and it changes only through `deposit` and `withdraw`, which check every
 * request before they change anything.
 */
export class BankAccount {
  #balance: number;
  readonly #history: number[];

  constructor(openingBalance: number = BANK_RULES.openingBalance) {
    if (!Number.isSafeInteger(openingBalance) || openingBalance < 0) {
      throw new RangeError(`An opening balance must be a whole number of at least 0`);
    }
    this.#balance = openingBalance;
    this.#history = [openingBalance];
  }

  static restore({ balance, history }: LedgerSnapshot): BankAccount {
    const [opening, ...changes] = history;
    if (opening === undefined || brokenRules({ balance, history }).length > 0) {
      throw new RangeError('Snapshot breaks the rules of an account');
    }
    const account = new BankAccount(opening);
    for (const change of changes) account.#apply(change);
    return account;
  }

  get balance(): number {
    return this.#balance;
  }

  snapshot(): LedgerSnapshot {
    return Object.freeze({ balance: this.#balance, history: Object.freeze([...this.#history]) });
  }

  deposit(amount: number): BankResponse {
    if (!isValidAmount(amount)) return refuse('invalid-amount');
    this.#apply(amount);
    return ACCEPTED;
  }

  withdraw(amount: number): BankResponse {
    if (!isValidAmount(amount)) return refuse('invalid-amount');
    if (amount > BANK_RULES.withdrawalLimit) return refuse('over-limit');
    if (amount > this.#balance) return refuse('insufficient');
    this.#apply(-amount);
    return ACCEPTED;
  }

  #apply(change: number): void {
    this.#balance += change;
    this.#history.push(change);
  }
}

/** Two objects that start alike. Only one of them can protect itself. */
const opening = (): LedgerSnapshot => new BankAccount().snapshot();

export class BankEngine implements SimulationEngine<BankState, BankCommand, BankOutcome> {
  readonly initialState: BankState = Object.freeze({ box: opening(), account: opening() });

  execute(state: BankState, command: BankCommand): Transition<BankState, BankOutcome> {
    return command.target === 'box' ? useBox(state, command) : useAccount(state, command);
  }
}

/** The cash box checks nothing. Whatever is asked for happens, even if it breaks a rule. */
function useBox(state: BankState, { type, amount }: BankCommand) {
  const { balance, history } = state.box;
  const box: LedgerSnapshot =
    type === 'write'
      ? { balance: amount, history }
      : { balance: balance + signed(type, amount), history: [...history, signed(type, amount)] };
  return {
    state: { ...state, box },
    outcome: { status: 'accepted', target: 'box', from: balance, to: box.balance } as const,
  };
}

function useAccount(state: BankState, { type, amount }: BankCommand) {
  const refused = (reason: BankRefusal) => ({
    state,
    outcome: { status: 'refused', target: 'account', reason } as const,
  });
  // A balance without a setter cannot be assigned. The language refuses before any rule is asked.
  if (type === 'write') return refused('read-only');

  const account = BankAccount.restore(state.account);
  const response = type === 'deposit' ? account.deposit(amount) : account.withdraw(amount);
  if (!response.accepted) return refused(response.reason);
  return {
    state: { ...state, account: account.snapshot() },
    outcome: {
      status: 'accepted',
      target: 'account',
      from: state.account.balance,
      to: account.balance,
    } as const,
  };
}

/** A withdrawal counts negative. For 0, `-amount` gives −0, which a number format shows as "-0". */
const signed = (type: Exclude<BankOperation, 'write'>, amount: number): number =>
  type === 'deposit' ? amount : 0 - amount;

/** Guards data from outside the program, such as a saved session. */
export function isBankCommand(value: unknown): value is BankCommand {
  if (typeof value !== 'object' || value === null) return false;
  const { type, target, amount } = value as Partial<Record<keyof BankCommand, unknown>>;
  return (
    BANK_OPERATIONS.some((operation) => operation === type) &&
    BANK_OBJECTS.some((object) => object === target) &&
    typeof amount === 'number' &&
    Number.isSafeInteger(amount) &&
    Math.abs(amount) <= BANK_RULES.largestAmount
  );
}
