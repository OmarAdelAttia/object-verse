import { getLanguageAdapter } from '@objectverse/language-adapters';
import {
  PaymentEngine,
  Timeline,
  type PaymentCommand,
  type PaymentObject,
  type PaymentStep,
} from '@objectverse/simulation-engine';
import { describe, expect, it } from 'vitest';
import {
  baseCode,
  checkoutLine,
  payCode,
  paymentOf,
  requestCode,
} from '@/features/lessons/polymorphism/checkoutPicture.ts';
import {
  handedOver,
  offersInstant,
  paymentSimulation,
  tasksAchievedBy,
  usePaymentSession,
} from '@/features/lessons/polymorphism/session.ts';

const engine = new PaymentEngine();
/** The step after a few requests, as the lesson records it. */
const after = (...commands: PaymentCommand[]): PaymentStep =>
  Timeline.replay(engine, commands).current;

const pay = (target: PaymentObject): PaymentCommand => ({ type: 'pay', target });
const add = (target: PaymentObject): PaymentCommand => ({ type: 'add', target });
/** The same way to pay, several times in a row. */
const payTimes = (target: PaymentObject, times: number) =>
  Array.from({ length: times }, () => pay(target));

describe('the payment of a step', () => {
  it('is there only when a pay method answered', () => {
    expect(paymentOf(after())).toBeNull();
    expect(paymentOf(after(add('instant')))).toBeNull();
    // The engine refuses to pay with a way that is not there, before any method runs.
    expect(paymentOf(after(pay('instant')))).toBeNull();
    expect(paymentOf(after(pay('wallet')))).toMatchObject({
      status: 'accepted',
      owner: 'Wallet',
      answer: 'paid',
      from: 25,
      to: 7,
    });
  });

  it('keeps the money of a way to pay that said no', () => {
    expect(paymentOf(after(...payTimes('cash', 2)))).toMatchObject({
      status: 'refused',
      answer: 'short',
      from: 12,
      to: 12,
      handed: null,
    });
  });
});

describe('the code of the checkout', () => {
  const python = getLanguageAdapter('python');
  const typescript = getLanguageAdapter('typescript');
  const javascript = getLanguageAdapter('javascript');

  it('names the class that a class extends as its first line does, and nothing for the others', () => {
    expect(baseCode(python, 'Card')).toBeNull();
    expect(baseCode(typescript, 'BankTransfer')).toBeNull();
    expect(baseCode(javascript, 'Card')).toBeNull();
    expect(baseCode(python, 'InstantTransfer')).toBe('InstantTransfer(BankTransfer)');
    expect(baseCode(typescript, 'InstantTransfer')).toBe('extends BankTransfer');
    expect(baseCode(javascript, 'InstantTransfer')).toBe('extends BankTransfer');
  });

  it('marks only the pay that replaces one above it, and only in TypeScript', () => {
    expect(payCode(python, 'InstantTransfer')).toBe('pay(amount)');
    expect(payCode(typescript, 'Card')).toBe('pay(amount)');
    expect(payCode(typescript, 'BankTransfer')).toBe('pay(amount)');
    expect(payCode(typescript, 'InstantTransfer')).toBe('override pay(amount)');
    expect(payCode(typescript, null)).toBe('pay(amount)');
    // JavaScript has no word for it: the method of the subclass simply replaces the other one.
    expect(payCode(javascript, 'InstantTransfer')).toBe('pay(amount)');
  });

  it('has one line in the checkout for every way to pay', () => {
    expect(checkoutLine(python)).toBe('return payment.pay(bill)');
    expect(checkoutLine(typescript)).toBe('return payment.pay(bill);');
    expect(checkoutLine(javascript)).toBe('return payment.pay(bill);');
  });

  it('writes a button as a call of the checkout, or as the constructor that adds a way to pay', () => {
    expect(requestCode(python, pay('card'))).toBe('checkout(card, 18)');
    expect(requestCode(typescript, pay('instant'))).toBe('checkout(instant, 18)');
    expect(requestCode(python, add('instant'))).toBe('InstantTransfer(60)');
    expect(requestCode(typescript, add('instant'))).toBe('new InstantTransfer(60)');
    expect(requestCode(javascript, add('instant'))).toBe('new InstantTransfer(60)');
  });
});

describe('the tasks of the lesson', () => {
  it.each([
    ['paying with the card', [pay('card')], ['pay-card']],
    ['paying with cash', [pay('cash')], ['pay-cash']],
    ['paying with the phone wallet', [pay('wallet')], ['pay-wallet']],
    ['paying by bank transfer', [pay('transfer')], ['pay-transfer']],
    ['cash saying no', payTimes('cash', 2), ['pay-cash', 'refuse-cash']],
    ['the phone wallet saying no', payTimes('wallet', 2), ['pay-wallet', 'refuse-wallet']],
    // No step asks for these refusals, which come only after more payments.
    ['the card saying no', payTimes('card', 3), ['pay-card']],
    ['the bank transfer saying no', payTimes('transfer', 4), ['pay-transfer']],
    ['adding the instant transfer', [add('instant')], []],
    ['the instant transfer paying', [add('instant'), pay('instant')], []],
    [
      'the instant transfer saying no',
      [add('instant'), ...payTimes('instant', 4)],
      ['refuse-instant'],
    ],
    [
      'the ordinary transfer beside the instant one',
      [add('instant'), pay('transfer')],
      ['pay-transfer', 'compare-transfer'],
    ],
    ['paying with the instant transfer before it is added', [pay('instant')], []],
    ['adding the instant transfer a second time', [add('instant'), add('instant')], []],
  ] as const)('counts %s', (_, commands, tasks) => {
    expect(tasksAchievedBy(after(...commands))).toEqual(tasks);
  });

  it('counts nothing before the first request', () => {
    expect(tasksAchievedBy(after())).toEqual([]);
  });

  it('has a task for every task of the outline, and no other', () => {
    // The tasks of the replay step are done on the timeline, not at the checkout.
    const outlined = paymentSimulation.outline.steps.flatMap((step) =>
      step.kind === 'workbench' ? (step.tasks ?? []) : [],
    );
    const run = [
      ...paymentSimulation.exampleRun,
      ...payTimes('wallet', 1),
      ...payTimes('instant', 3),
    ];
    const achieved = Timeline.replay(engine, run).steps.flatMap(tasksAchievedBy);
    expect([...new Set(achieved)].sort()).toEqual([...outlined].sort());
  });
});

describe('the example and the prediction', () => {
  it('lets every way to pay answer, cash say no, and both transfers pay', () => {
    const { steps } = Timeline.replay(engine, paymentSimulation.exampleRun);
    const answers = steps.flatMap((step) => {
      const payment = paymentOf(step);
      return payment ? [`${payment.owner}:${payment.answer}`] : [];
    });
    expect(answers).toEqual([
      'Card:approved',
      'Cash:change',
      'Wallet:paid',
      'BankTransfer:pending',
      'Cash:short',
      'InstantTransfer:arrived',
      'BankTransfer:pending',
    ]);
    expect(steps.at(-1)?.state).toEqual({
      card: { money: 22 },
      cash: { money: 12 },
      wallet: { money: 7 },
      transfer: { money: 24 },
      instant: { money: 42 },
    });
  });

  it('asks about the instant transfer only while its money still covers the bill', () => {
    const { prediction } = paymentSimulation;
    expect(prediction.setup).toEqual([add('instant')]);
    expect(prediction.isReady(after().state)).toBe(false);
    expect(prediction.isReady(after(add('instant')).state)).toBe(true);
    expect(prediction.isReady(after(add('instant'), ...payTimes('instant', 2)).state)).toBe(true);
    // With 6 left, every answer would end in the same refusal.
    expect(prediction.isReady(after(add('instant'), ...payTimes('instant', 3)).state)).toBe(false);
    expect(after(add('instant'), prediction.event).outcome).toEqual({
      status: 'accepted',
      type: 'pay',
      target: 'instant',
      owner: 'InstantTransfer',
      overrides: 'BankTransfer',
      answer: 'arrived',
      from: 60,
      to: 42,
      handed: null,
      returned: 'arrived',
    });
  });
});

describe('the way to pay in the hand of the learner', () => {
  it('is the chosen one while it exists, then the one that paid last, then the card', () => {
    const session = usePaymentSession.getState();
    expect(handedOver(usePaymentSession.getState())).toBe('card');
    session.select('instant');
    // The instant transfer is not there yet.
    expect(handedOver(usePaymentSession.getState())).toBe('card');
    session.run(pay('wallet'));
    expect(handedOver(usePaymentSession.getState())).toBe('wallet');
    session.run(add('instant'));
    expect(handedOver(usePaymentSession.getState())).toBe('instant');
    session.select('cash');
    expect(handedOver(usePaymentSession.getState())).toBe('cash');
  });

  it('is offered the instant transfer from the prediction on', () => {
    const { visit } = usePaymentSession.getState();
    const offered = (step: string) => {
      visit(step);
      return offersInstant(usePaymentSession.getState());
    };
    expect(offered('checkout')).toBe(false);
    expect(offered('refusal')).toBe(false);
    expect(offered('predict')).toBe(true);
    expect(offered('experiment')).toBe(true);
    expect(offered('replay')).toBe(true);
  });
});
