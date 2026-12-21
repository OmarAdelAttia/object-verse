import { BANK_RULES, type BankStep } from './bank.ts';
import type { ExecutedCode, Statement } from './statement.ts';

/** The variables of the program and the classes they hold. */
const OPENING: readonly Statement[] = [
  { kind: 'create', name: 'box', type: 'CashBox', values: [BANK_RULES.openingBalance] },
  { kind: 'create', name: 'account', type: 'BankAccount', values: [BANK_RULES.openingBalance] },
];

/**
 * The program behind a recorded step. Both objects exist from the start, so the first step is the
 * two constructor calls. Everything the cash box does runs its class, which has no checks to show.
 */
export function bankCode({ command }: BankStep): ExecutedCode {
  if (!command) return { statements: OPENING, region: 'constructor' };
  const { type, target, amount } = command;
  const isBox = target === 'box';

  if (type === 'write') {
    const assignment: Statement = { kind: 'assign', name: target, field: 'balance', value: amount };
    return {
      statements: [isBox ? assignment : { ...assignment, isReadOnly: true }],
      region: isBox ? 'cash-box' : 'balance',
    };
  }
  return {
    statements: [{ kind: 'call', name: target, method: type, values: [amount] }],
    region: isBox ? 'cash-box' : type,
  };
}
