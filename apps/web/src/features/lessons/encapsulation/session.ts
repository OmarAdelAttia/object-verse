import type { LessonOutline } from '@objectverse/educational-content';
import {
  BANK_RULES,
  BankEngine,
  isBankCommand,
  type BankCommand,
  type BankOutcome,
  type BankState,
  type BankStep,
} from '@objectverse/simulation-engine';
import outline from '@content/lessons/encapsulation/outline.json';
import { createLessonSession, type LessonSimulation } from '@/stores/createLessonSession.ts';

export const bankSimulation: LessonSimulation<BankState, BankCommand, BankOutcome> = {
  outline: outline as LessonOutline,
  engine: new BankEngine(),
  isCommand: isBankCommand,
  tasksAchievedBy,
  // The cash box ends below zero and contradicts its list. The cash machine ends with a refusal.
  exampleRun: [
    { type: 'write', target: 'box', amount: 1000 },
    { type: 'write', target: 'account', amount: 1000 },
    { type: 'deposit', target: 'account', amount: 50 },
    { type: 'withdraw', target: 'account', amount: 30 },
    { type: 'withdraw', target: 'box', amount: 1200 },
    { type: 'withdraw', target: 'account', amount: 500 },
  ],
  prediction: {
    setup: [],
    // The question is about a cash machine that holds 100.
    isReady: ({ account }) => account.balance === BANK_RULES.openingBalance,
    event: { type: 'withdraw', target: 'account', amount: 150 },
  },
};

export function tasksAchievedBy({ command, outcome }: BankStep): readonly string[] {
  if (!command || !outcome) return [];
  if (command.type === 'write') return [command.target === 'box' ? 'write-box' : 'write-account'];
  if (outcome.status === 'refused') {
    return [outcome.reason === 'invalid-amount' ? 'not-positive' : 'too-much'];
  }
  if (outcome.target === 'account') return [command.type];
  const isOverdrawn =
    command.type === 'withdraw' && command.amount > 0 && command.amount > outcome.from;
  return isOverdrawn ? ['box-overdraw'] : [];
}

export const useBankSession = createLessonSession(bankSimulation);
