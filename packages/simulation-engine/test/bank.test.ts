import { describe, expect, it } from 'vitest';
import {
  BANK_RULES,
  BankAccount,
  BankEngine,
  METER_START,
  Timeline,
  bankCode,
  brokenRules,
  isBankCommand,
  keepsMeterRule,
  meterStatement,
  narrateBank,
  runMeter,
  type BankCommand,
} from '../src/index.ts';

const engine = new BankEngine();
const run = (...commands: BankCommand[]) => Timeline.replay(engine, commands);
const box = (type: BankCommand['type'], amount: number): BankCommand => ({
  type,
  target: 'box',
  amount,
});
const account = (type: BankCommand['type'], amount: number): BankCommand => ({
  type,
  target: 'account',
  amount,
});

describe('the bank account', () => {
  it('starts with its opening balance as the first line of its history', () => {
    expect(new BankAccount(100).snapshot()).toEqual({ balance: 100, history: [100] });
    expect(new BankAccount(0).snapshot()).toEqual({ balance: 0, history: [0] });
  });

  it('refuses to open with a balance below zero or with a fraction', () => {
    expect(() => new BankAccount(-1)).toThrow(RangeError);
    expect(() => new BankAccount(0.5)).toThrow(RangeError);
  });

  it('takes deposits of positive whole numbers only', () => {
    const subject = new BankAccount(100);
    expect(subject.deposit(1)).toEqual({ accepted: true });
    for (const amount of [0, -50, 2.5, Number.NaN]) {
      expect(subject.deposit(amount)).toEqual({ accepted: false, reason: 'invalid-amount' });
    }
    expect(subject.snapshot()).toEqual({ balance: 101, history: [100, 1] });
  });

  it('pays out up to its balance and up to the limit of one withdrawal, never more', () => {
    const subject = new BankAccount(1000);
    expect(subject.withdraw(BANK_RULES.withdrawalLimit + 1)).toEqual({
      accepted: false,
      reason: 'over-limit',
    });
    expect(subject.withdraw(BANK_RULES.withdrawalLimit)).toEqual({ accepted: true });
    expect(subject.withdraw(500)).toEqual({ accepted: true });
    expect(subject.withdraw(1)).toEqual({ accepted: false, reason: 'insufficient' });
    expect(subject.withdraw(0)).toEqual({ accepted: false, reason: 'invalid-amount' });
    expect(subject.snapshot()).toEqual({ balance: 0, history: [1000, -500, -500] });
  });

  it('can be rebuilt from a snapshot, but not from one that breaks its rules', () => {
    const subject = new BankAccount(100);
    subject.deposit(50);
    expect(BankAccount.restore(subject.snapshot()).snapshot()).toEqual(subject.snapshot());
    expect(() => BankAccount.restore({ balance: 1000, history: [100] })).toThrow(RangeError);
    expect(() => BankAccount.restore({ balance: -5, history: [-5] })).toThrow(RangeError);
    expect(() => BankAccount.restore({ balance: 0, history: [] })).toThrow(RangeError);
  });

  it('hands out a copy of its history, so that nobody can change it from outside', () => {
    const subject = new BankAccount(100);
    const { history } = subject.snapshot();
    expect(Object.isFrozen(history)).toBe(true);
    expect(subject.snapshot().history).not.toBe(history);
  });
});

describe('the bank engine', () => {
  it('starts with two objects that are exactly alike', () => {
    expect(engine.initialState.box).toEqual(engine.initialState.account);
    expect(engine.initialState.box).toEqual({ balance: 100, history: [100] });
  });

  it('lets anybody write any balance into the cash box, which then contradicts its history', () => {
    const { state, outcome } = run(box('write', 1000)).current;
    expect(outcome).toEqual({ status: 'accepted', target: 'box', from: 100, to: 1000 });
    expect(state.box).toEqual({ balance: 1000, history: [100] });
    expect(brokenRules(state.box)).toEqual(['history']);
    expect(state.account).toEqual(engine.initialState.account);
  });

  it('lets the cash box pay out more than it holds and take amounts that make no sense', () => {
    const { state } = run(box('withdraw', 150), box('deposit', -20), box('deposit', 0)).current;
    expect(state.box).toEqual({ balance: -70, history: [100, -150, -20, 0] });
    expect(brokenRules(state.box)).toEqual(['below-zero']);
  });

  it('records a withdrawal of nothing as 0, because a number format shows −0 with a sign', () => {
    const { history } = run(box('withdraw', 0)).current.state.box;
    expect(Object.is(history.at(-1), 0)).toBe(true);
  });

  it('refuses to let anybody write the balance of the account', () => {
    const { state, outcome } = run(account('write', 1000)).current;
    expect(outcome).toEqual({ status: 'refused', target: 'account', reason: 'read-only' });
    expect(state).toBe(engine.initialState);
  });

  it('changes the account only through deposit and withdraw, which keep every rule', () => {
    const timeline = run(
      account('deposit', 50),
      account('withdraw', 150),
      account('withdraw', 1),
      account('deposit', -50),
      account('withdraw', 600),
    );
    expect(timeline.steps.map(({ outcome }) => outcome?.status ?? null)).toEqual([
      null,
      'accepted',
      'accepted',
      'refused',
      'refused',
      'refused',
    ]);
    expect(timeline.current.state.account).toEqual({ balance: 0, history: [100, 50, -150] });
    for (const { state } of timeline.steps) expect(brokenRules(state.account)).toEqual([]);
  });

  it('leaves the state untouched when it refuses, so a refusal has no side effects', () => {
    const before = run(account('deposit', 50)).current.state;
    const after = engine.execute(before, account('withdraw', 151));
    expect(after.state).toBe(before);
    expect(after.outcome).toMatchObject({ reason: 'insufficient' });
  });
});

describe('saved bank commands', () => {
  it.each([
    [{ type: 'deposit', target: 'account', amount: 50 }, true],
    [{ type: 'write', target: 'box', amount: -50 }, true],
    [{ type: 'withdraw', target: 'account', amount: BANK_RULES.largestAmount }, true],
    [{ type: 'withdraw', target: 'account', amount: BANK_RULES.largestAmount + 1 }, false],
    [{ type: 'deposit', target: 'account', amount: 2.5 }, false],
    [{ type: 'deposit', target: 'account', amount: '50' }, false],
    [{ type: 'steal', target: 'account', amount: 50 }, false],
    [{ type: 'deposit', target: 'vault', amount: 50 }, false],
    [{ type: 'deposit', target: 'account' }, false],
    [null, false],
    ['deposit', false],
  ])('recognizes %j: %s', (value, expected) => {
    expect(isBankCommand(value)).toBe(expected);
  });
});

describe('the program behind a recording of the bank', () => {
  it('begins with both constructors, because both objects exist from the start', () => {
    expect(bankCode(run().current)).toEqual({
      region: 'constructor',
      statements: [
        { kind: 'create', name: 'box', type: 'CashBox', values: [100] },
        { kind: 'create', name: 'account', type: 'BankAccount', values: [100] },
      ],
    });
  });

  it('writes an assignment, and marks the one that the language refuses', () => {
    const [, written, refused] = run(box('write', 1000), account('write', 1000)).steps.map(
      bankCode,
    );
    expect(written).toEqual({
      region: 'cash-box',
      statements: [{ kind: 'assign', name: 'box', field: 'balance', value: 1000 }],
    });
    expect(refused).toEqual({
      region: 'balance',
      statements: [
        { kind: 'assign', name: 'account', field: 'balance', value: 1000, isReadOnly: true },
      ],
    });
  });

  it('calls the method, also when it then refuses, because the object decides', () => {
    const steps = run(box('deposit', 5), account('withdraw', 900)).steps.map(bankCode);
    expect(steps.slice(1)).toEqual([
      {
        region: 'cash-box',
        statements: [{ kind: 'call', name: 'box', method: 'deposit', values: [5] }],
      },
      {
        region: 'withdraw',
        statements: [{ kind: 'call', name: 'account', method: 'withdraw', values: [900] }],
      },
    ]);
  });
});

describe('the narration of the bank', () => {
  const narrate = (...commands: BankCommand[]) => run(...commands).steps.map(narrateBank);

  it('tells the start, a change and a refusal with every number a sentence needs', () => {
    expect(narrate(account('deposit', 50), account('withdraw', 600))).toEqual([
      [{ id: 'opened', balance: 100 }],
      [{ id: 'deposited', target: 'account', amount: 50, from: 100, to: 150 }],
      [{ id: 'refused', reason: 'over-limit', amount: 600, balance: 150, limit: 500 }],
    ]);
  });

  it('says what the cash box let happen, and which rule it now breaks', () => {
    const [, written, overdrawn, nonsense] = narrate(
      box('write', 1000),
      box('withdraw', 1200),
      box('deposit', -5),
    );
    expect(written).toEqual([
      { id: 'written', from: 100, to: 1000 },
      { id: 'history-differs', balance: 1000, total: 100 },
    ]);
    expect(overdrawn).toEqual([
      { id: 'withdrawn', target: 'box', amount: 1200, from: 1000, to: -200 },
      { id: 'below-zero', balance: -200 },
      { id: 'history-differs', balance: -200, total: -1100 },
    ]);
    expect(nonsense).toContainEqual({ id: 'unchecked', amount: -5 });
  });
});

describe('the prepaid meter', () => {
  it('raises its credit only by a payment while top-up and use check their amounts', () => {
    const paid = runMeter(METER_START, { type: 'top-up', amount: 30 });
    expect(paid).toEqual({ credit: 50, paid: 50, used: 0 });
    const used = runMeter(paid, { type: 'use', amount: 50 });
    expect(used).toEqual({ credit: 0, paid: 50, used: 50 });
    expect(runMeter(used, { type: 'use', amount: 1 })).toBe(used);
    expect(runMeter(used, { type: 'top-up', amount: -10 })).toBe(used);
    expect([paid, used].every(keepsMeterRule)).toBe(true);
  });

  it('lets set-credit break the rule, because it checks nothing', () => {
    const free = runMeter(METER_START, { type: 'set-credit', amount: 1000 });
    expect(free.credit).toBe(1000);
    expect(keepsMeterRule(free)).toBe(false);
  });

  it('is written as a call on the meter', () => {
    expect(meterStatement({ type: 'set-credit', amount: 1000 })).toEqual({
      kind: 'call',
      name: 'meter',
      method: 'set-credit',
      values: [1000],
    });
  });
});
