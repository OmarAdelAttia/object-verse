import {
  BANK_RULES,
  brokenRules,
  total,
  type BankObject,
  type BankRefusal,
  type BankStep,
} from './bank.ts';

/**
 * What happened in a step of the bank, as messages that each language phrases in its own way. Like
 * the narration of the cars, it is the text equivalent of the picture and is derived from the same
 * step.
 */
export type BankNarration =
  | { readonly id: 'opened'; readonly balance: number }
  | { readonly id: 'written'; readonly from: number; readonly to: number }
  | {
      readonly id: 'deposited' | 'withdrawn';
      readonly target: BankObject;
      readonly amount: number;
      readonly from: number;
      readonly to: number;
    }
  | {
      readonly id: 'refused';
      readonly reason: BankRefusal;
      readonly amount: number;
      readonly balance: number;
      readonly limit: number;
    }
  /** The cash box took an amount that no account would accept. */
  | { readonly id: 'unchecked'; readonly amount: number }
  | { readonly id: 'below-zero'; readonly balance: number }
  | { readonly id: 'history-differs'; readonly balance: number; readonly total: number };

export function narrateBank({ command, outcome, state }: BankStep): readonly BankNarration[] {
  if (!command || !outcome) return [{ id: 'opened', balance: BANK_RULES.openingBalance }];
  const { type, amount } = command;

  if (outcome.status === 'refused') {
    const { balance } = state.account;
    return [
      { id: 'refused', reason: outcome.reason, amount, balance, limit: BANK_RULES.withdrawalLimit },
    ];
  }

  const { target, from, to } = outcome;
  const change: BankNarration =
    type === 'write'
      ? { id: 'written', from, to }
      : { id: type === 'deposit' ? 'deposited' : 'withdrawn', target, amount, from, to };
  if (target === 'account') return [change];

  const { box } = state;
  const broken = brokenRules(box);
  return [
    change,
    ...(type !== 'write' && amount <= 0 ? [{ id: 'unchecked', amount } as const] : []),
    ...(broken.includes('below-zero') ? [{ id: 'below-zero', balance: box.balance } as const] : []),
    ...(broken.includes('history')
      ? [{ id: 'history-differs', balance: box.balance, total: total(box.history) } as const]
      : []),
  ];
}
