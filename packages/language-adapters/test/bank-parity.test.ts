import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import {
  BANK_OBJECTS,
  BANK_OPERATIONS,
  BANK_RULES,
  BankEngine,
  Timeline,
  bankCode,
  brokenRules,
  type BankCommand,
  type BankObject,
  type BankOperation,
  type LedgerSnapshot,
  type Statement,
} from '@objectverse/simulation-engine';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import {
  BankAccount as LessonAccount,
  CashBox,
} from '../../../content/code-examples/encapsulation/typescript/bank.ts';
import { getLanguageAdapter } from '../src/index.ts';

/**
 * The encapsulation lesson shows the cash box and the account three times: in the engine of the
 * animation, in Python and in TypeScript. These tests give all three the same requests and compare
 * every state, so the classes that a learner reads keep the rules that the learner sees.
 */
interface Observation {
  readonly accepted: boolean;
  readonly box: LedgerSnapshot;
  readonly account: LedgerSnapshot;
}

const examples = resolve(import.meta.dirname, '../../../content/code-examples/encapsulation');
const AMOUNTS = [-50, 0, 1, 20, 50, 150, 499, 500, 501, 1000] as const;

const scenarios: BankCommand[][] = [
  // Every refusal of the account, and every way in which the cash box breaks a rule.
  [
    request('account', 'write', 1000),
    request('account', 'deposit', 0),
    request('account', 'deposit', -50),
    request('account', 'withdraw', 0),
    request('account', 'withdraw', -50),
    request('account', 'withdraw', 101),
    request('account', 'deposit', 900),
    request('account', 'withdraw', 501),
    request('account', 'withdraw', 500),
    request('account', 'withdraw', 500),
    request('account', 'withdraw', 1),
    request('box', 'write', 1000),
    request('box', 'withdraw', 2000),
    request('box', 'deposit', -50),
    request('box', 'withdraw', 0),
  ],
  ...pseudoRandomScenarios(60, 40),
];

/**
 * Compared as JSON, which is also how the Python runner reports. JSON has no −0, which TypeScript
 * computes for `-amount` when a learner takes 0 out of the cash box.
 */
const asJson = (value: unknown): unknown => JSON.parse(JSON.stringify(value));
const expected = asJson(scenarios.map(runEngine));

describe('the classes of the encapsulation lesson behave like the simulation', () => {
  it('in TypeScript', () => {
    expect(asJson(scenarios.map(runTypeScript))).toEqual(expected);
  });

  it('in Python', () => {
    const python = getLanguageAdapter('python');
    const input = {
      opening: BANK_RULES.openingBalance,
      scenarios: scenarios.map((scenario) =>
        scenario.map(({ target, type, amount }) => [target, python.identifier(type), amount]),
      ),
    };
    const result = spawnSync(
      'python3',
      [resolve(import.meta.dirname, 'bank_parity_runner.py'), resolve(examples, 'python')],
      {
        input: JSON.stringify(input),
        encoding: 'utf8',
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
      },
    );
    expect(result.error, 'python3 is required to verify the Python examples').toBeUndefined();
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual(expected);
  });

  it('with scenarios that reach every refusal and break every rule of the cash box', () => {
    const steps = scenarios.flatMap((scenario) => replay(scenario).steps);
    const reasons = new Set(
      steps.flatMap(({ outcome }) => (outcome?.status === 'refused' ? [outcome.reason] : [])),
    );
    expect([...reasons].sort()).toEqual([
      'insufficient',
      'invalid-amount',
      'over-limit',
      'read-only',
    ]);
    const broken = new Set(steps.flatMap(({ state }) => brokenRules(state.box)));
    expect([...broken].sort()).toEqual(['below-zero', 'history']);
    expect(steps.some(({ state }) => brokenRules(state.account).length > 0)).toBe(false);
  });
});

/**
 * When a learner writes a balance, the code panel shows the assignment and says how each language
 * refuses it for the account. These tests ask the languages themselves.
 */
describe('what the code panel says about writing a balance', () => {
  const opening = bankCode(replay([]).current).statements;
  const writes = (target: BankObject): Statement => {
    const [statement] = bankCode(replay([request(target, 'write', 1000)]).current).statements;
    if (!statement) throw new Error(`Writing the ${target} shows no statement`);
    return statement;
  };

  it('is what Python does while the program runs', () => {
    const python = getLanguageAdapter('python');
    expect(python.write(writes('account'))).toContain('# raises AttributeError');
    const program = [
      'from bank import BankAccount, CashBox',
      ...opening.map((statement) => python.write(statement)),
      python.write(writes('box')),
      'print(box.balance)',
      'try:',
      `    ${python.write(writes('account'))}`,
      'except AttributeError:',
      '    print("AttributeError")',
      'print(account.balance)',
    ].join('\n');
    const result = spawnSync('python3', ['-c', program], {
      cwd: resolve(examples, 'python'),
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual(['1000', 'AttributeError', '100']);
  });

  it('is what the TypeScript compiler reports before the program runs', () => {
    const typescript = getLanguageAdapter('typescript');
    const lines = [
      'import { BankAccount, CashBox } from "./bank.ts";',
      ...opening.map((statement) => typescript.write(statement)),
      typescript.write(writes('box')),
      typescript.write(writes('account')),
    ];
    const errors = typeCheck(lines.join('\n'));
    expect(errors).toHaveLength(1);
    const [error] = errors;
    expect(error?.line).toBe(lines.length - 1);
    expect(lines.at(-1)).toContain(`// error TS${error?.code}: read-only property`);
  });
});

function replay(commands: readonly BankCommand[]) {
  return Timeline.replay(new BankEngine(), commands);
}

function runEngine(scenario: BankCommand[]): Observation[] {
  return replay(scenario)
    .steps.slice(1)
    .map(({ state, outcome }) => {
      if (!outcome) throw new Error('A recorded request lost its outcome');
      return { accepted: outcome.status === 'accepted', box: state.box, account: state.account };
    });
}

function runTypeScript(scenario: BankCommand[]): Observation[] {
  const box = new CashBox(BANK_RULES.openingBalance);
  const account = new LessonAccount(BANK_RULES.openingBalance);
  return scenario.map(({ target, type, amount }) => {
    const accepted =
      target === 'box' ? useBox(box, type, amount) : useAccount(account, type, amount);
    return {
      accepted,
      box: { balance: box.balance, history: [...box.history] },
      account: { balance: account.balance, history: account.history },
    };
  });
}

function useBox(box: CashBox, type: BankOperation, amount: number): boolean {
  if (type === 'write') box.balance = amount;
  else box[type](amount);
  return true;
}

function useAccount(account: LessonAccount, type: BankOperation, amount: number): boolean {
  // The compiler refuses this assignment in a program. Reflect.set tries it while the program
  // runs, where a getter without a setter refuses it again, and reports that as false.
  if (type === 'write') return Reflect.set(account, 'balance', amount);
  return account[type](amount);
}

/** Type-checks one program next to the TypeScript class of the lesson, with the strict rules. */
function typeCheck(source: string): { line: number; code: number }[] {
  const file = resolve(examples, 'typescript', 'code-panel.ts');
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2023,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowImportingTsExtensions: true,
    lib: ['lib.es2023.d.ts'],
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const fileExists = host.fileExists.bind(host);
  const getSourceFile = host.getSourceFile.bind(host);
  host.fileExists = (name) => name === file || fileExists(name);
  host.getSourceFile = (name, version, ...rest) =>
    name === file
      ? ts.createSourceFile(name, source, version)
      : getSourceFile(name, version, ...rest);
  const program = ts.createProgram({ rootNames: [file], options, host });
  return ts.getPreEmitDiagnostics(program).map((diagnostic) => ({
    line: diagnostic.file?.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line ?? -1,
    code: diagnostic.code,
  }));
}

function request(target: BankObject, type: BankOperation, amount: number): BankCommand {
  return { target, type, amount };
}

function pseudoRandomScenarios(count: number, length: number): BankCommand[][] {
  let seed = 7;
  const random = (limit: number): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * limit);
  };
  const pick = <Item>(items: readonly [Item, ...Item[]]): Item =>
    items[random(items.length)] ?? items[0];
  return Array.from({ length: count }, () =>
    Array.from({ length }, () => request(pick(BANK_OBJECTS), pick(BANK_OPERATIONS), pick(AMOUNTS))),
  );
}
