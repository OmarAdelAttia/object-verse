import { getLanguageAdapter } from '@objectverse/language-adapters';
import {
  BankEngine,
  Timeline,
  type BankCommand,
  type BankStep,
} from '@objectverse/simulation-engine';
import { describe, expect, it } from 'vitest';
import {
  amountFormat,
  parseAmount,
  requestCode,
} from '@/features/lessons/encapsulation/amounts.ts';
import { checksOf, notesIn, screenOf } from '@/features/lessons/encapsulation/bankPicture.ts';
import { bankSimulation, tasksAchievedBy } from '@/features/lessons/encapsulation/session.ts';

const engine = new BankEngine();
/** The step after a few requests, as the lesson records it. */
const after = (...commands: BankCommand[]): BankStep => Timeline.replay(engine, commands).current;

const request = (
  type: BankCommand['type'],
  target: BankCommand['target'],
  amount: number,
): BankCommand => ({ type, target, amount });

describe('reading an amount', () => {
  it.each([
    ['150', 150],
    [' -50 ', -50],
    ['+20', 20],
    ['1,000', 1000],
    ['1 000 000', 1_000_000],
    ['\u2212' + '30', -30],
    ['١٥٠', 150],
    ['-١٬٠٠٠', -1000],
    ['۲۵', 25],
    ['\u200e-200', -200],
  ])('reads %j as %d', (text, amount) => {
    expect(parseAmount(text)).toBe(amount);
  });

  it.each(['', 'abc', '1.5', '12a', '--5', '1,000,001', '-1000001', '٫٥'])('refuses %j', (text) => {
    expect(parseAmount(text)).toBeNull();
  });

  it('turns -0 into 0, because a number format would show the sign', () => {
    expect(Object.is(parseAmount('-0'), 0)).toBe(true);
  });
});

describe('writing amounts', () => {
  it('uses separators and Western digits in both languages', () => {
    expect(amountFormat('en').plain(1500)).toBe('1,500');
    expect(amountFormat('ar').plain(1500)).toMatch(/^1[,٬]500$/u);
    expect(amountFormat('en').signed(50)).toBe('+50');
    expect(amountFormat('en').signed(0)).toBe('0');
    expect(amountFormat('ar').signed(-30)).toMatch(/^\p{Cf}?-30$/u);
  });

  it('writes a request as each language writes it', () => {
    const python = getLanguageAdapter('python');
    const typescript = getLanguageAdapter('typescript');
    const javascript = getLanguageAdapter('javascript');
    expect(requestCode(python, request('withdraw', 'account', 150))).toBe('account.withdraw(150)');
    expect(requestCode(typescript, request('write', 'box', -50))).toBe('box.balance = -50');
    expect(requestCode(javascript, request('write', 'box', -50))).toBe('box.balance = -50');
    expect(requestCode(python, { type: 'deposit', target: 'box', amount: null })).toBe(
      'box.deposit(…)',
    );
  });
});

describe('the picture of the cash machine', () => {
  it.each([
    ['a deposit asks one check', request('deposit', 'account', 50), ['pass', 'skip', 'skip']],
    ['a deposit of nothing fails it', request('deposit', 'account', 0), ['fail', 'skip', 'skip']],
    ['a withdrawal asks all three', request('withdraw', 'account', 30), ['pass', 'pass', 'pass']],
    [
      'a negative amount stops at once',
      request('withdraw', 'account', -5),
      ['fail', 'skip', 'skip'],
    ],
    ['600 breaks the limit', request('withdraw', 'account', 600), ['pass', 'fail', 'skip']],
    ['150 is not covered', request('withdraw', 'account', 150), ['pass', 'pass', 'fail']],
    ['an assignment reaches none', request('write', 'account', 1000), ['skip', 'skip', 'skip']],
  ])('shows the checks: %s', (_, command, results) => {
    expect(checksOf(after(command))).toEqual(results);
  });

  it('shows no checks when the cash machine was not asked', () => {
    expect(checksOf(after())).toBeNull();
    expect(checksOf(after(request('withdraw', 'box', 600)))).toBeNull();
  });

  it('says on its screen what happened', () => {
    expect(screenOf(after())).toEqual({ kind: 'ready' });
    expect(screenOf(after(request('deposit', 'account', 50)))).toEqual({
      kind: 'deposit',
      amount: 50,
    });
    expect(screenOf(after(request('withdraw', 'account', 600)))).toEqual({
      kind: 'refused',
      reason: 'over-limit',
    });
    expect(screenOf(after(request('deposit', 'box', 50)))).toEqual({ kind: 'ready' });
  });
});

describe('the picture of the cash box', () => {
  it('shows the money that really went in, not the number written on it', () => {
    expect(notesIn([100])).toBe(1);
    expect(notesIn([100, 50])).toBe(2);
    expect(notesIn(after(request('write', 'box', 1000)).state.box.history)).toBe(1);
    expect(notesIn([100, -1200])).toBe(0);
    expect(notesIn([1_000_000])).toBe(6);
  });
});

describe('the tasks of the lesson', () => {
  it.each([
    ['writing the cash box', request('write', 'box', 1000), ['write-box']],
    ['writing the cash machine', request('write', 'account', 1000), ['write-account']],
    ['paying in', request('deposit', 'account', 50), ['deposit']],
    ['taking out', request('withdraw', 'account', 30), ['withdraw']],
    ['asking for too much at once', request('withdraw', 'account', 600), ['too-much']],
    ['asking for more than it holds', request('withdraw', 'account', 150), ['too-much']],
    ['paying in nothing', request('deposit', 'account', 0), ['not-positive']],
    ['taking out a negative amount', request('withdraw', 'account', -50), ['not-positive']],
    ['emptying the cash box and more', request('withdraw', 'box', 150), ['box-overdraw']],
    ['taking out what the cash box holds', request('withdraw', 'box', 100), []],
    ['taking a negative amount from the cash box', request('withdraw', 'box', -50), []],
    ['paying into the cash box', request('deposit', 'box', 50), []],
  ])('counts %s', (_, command, tasks) => {
    expect(tasksAchievedBy(after(command))).toEqual(tasks);
  });

  it('does not count a negative withdrawal as overdrawing a cash box that is already below zero', () => {
    const below = [request('write', 'box', -200), request('withdraw', 'box', -50)];
    expect(tasksAchievedBy(after(...below))).toEqual([]);
    expect(
      tasksAchievedBy(after(request('write', 'box', -200), request('withdraw', 'box', 10))),
    ).toEqual(['box-overdraw']);
  });

  it('has a task for every task of the outline, and no other', () => {
    // The tasks of the replay step are done on the timeline, not by the bank.
    const outlined = bankSimulation.outline.steps.flatMap((step) =>
      step.kind === 'workbench' ? (step.tasks ?? []) : [],
    );
    const commands = [
      request('write', 'box', 1000),
      request('write', 'account', 1000),
      request('deposit', 'account', 50),
      request('withdraw', 'account', 30),
      request('withdraw', 'account', 600),
      request('deposit', 'account', 0),
      request('withdraw', 'box', 5000),
    ];
    const achieved = Timeline.replay(engine, commands).steps.flatMap(tasksAchievedBy);
    expect([...new Set(achieved)].sort()).toEqual([...outlined].sort());
  });
});

describe('the example and the prediction', () => {
  it('ends the example with a refusal of the cash machine and a cash box below zero', () => {
    const { state, outcome } = Timeline.replay(engine, bankSimulation.exampleRun).current;
    expect(outcome).toEqual({ status: 'refused', target: 'account', reason: 'insufficient' });
    expect(state.account.balance).toBe(120);
    expect(state.box.balance).toBeLessThan(0);
  });

  it('asks about a cash machine that holds 100, which refuses 150', () => {
    const { prediction } = bankSimulation;
    const fresh = Timeline.replay(engine, prediction.setup).current;
    expect(prediction.isReady(fresh.state)).toBe(true);
    expect(prediction.isReady(after(request('deposit', 'account', 50)).state)).toBe(false);
    expect(Timeline.replay(engine, [prediction.event]).current.outcome).toEqual({
      status: 'refused',
      target: 'account',
      reason: 'insufficient',
    });
  });
});
