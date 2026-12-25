import { describe, expect, it } from 'vitest';
import {
  MEDIA_ITEMS,
  PAYMENT_OBJECTS,
  PAYMENT_OPENING,
  PAYMENT_RULES,
  PaymentEngine,
  Timeline,
  handedFor,
  isPaymentCommand,
  narratePayments,
  overriddenPay,
  payRegion,
  payReturned,
  paymentCode,
  playCall,
  playStatement,
  type PaymentCommand,
  type PaymentObject,
} from '../src/index.ts';

const engine = new PaymentEngine();
const run = (...commands: PaymentCommand[]) => Timeline.replay(engine, commands);
const pay = (target: PaymentObject): PaymentCommand => ({ type: 'pay', target });
const add = (target: PaymentObject): PaymentCommand => ({ type: 'add', target });
const times = (count: number, command: PaymentCommand): PaymentCommand[] =>
  Array.from({ length: count }, () => command);
const last = (...commands: PaymentCommand[]) => run(...commands).current;

describe('the checkout engine', () => {
  it('starts with four ways to pay, no instant transfer and simplified rules', () => {
    expect(engine.initialState).toEqual({
      card: { money: 40 },
      cash: { money: 30 },
      wallet: { money: 25 },
      transfer: { money: 60 },
      instant: null,
    });
    expect(PAYMENT_RULES).toEqual({ bill: 18, note: 10 });
    expect(Object.isFrozen(engine.initialState)).toBe(true);
    expect(Object.isFrozen(engine.initialState.card)).toBe(true);
  });

  it.each([
    ['card', 'Card', 'approved', 22],
    ['cash', 'Cash', 'change', 12],
    ['wallet', 'Wallet', 'paid', 7],
    ['transfer', 'BankTransfer', 'pending', 42],
  ] as const)(
    'lets %s pay the bill with the pay of its own class, %s',
    (target, owner, answer, left) => {
      const { outcome, state } = last(pay(target));
      expect(outcome).toMatchObject({ status: 'accepted', type: 'pay', target, owner, answer });
      expect(outcome).toMatchObject({ overrides: null, to: left });
      expect(state[target]).toEqual({ money: left });
    },
  );

  it('hands over cash in notes of 10 and takes the change back', () => {
    expect(last(pay('cash')).outcome).toMatchObject({ from: 30, to: 12, handed: 20 });
    expect(last(pay('card')).outcome).toMatchObject({ handed: null });
    expect(handedFor(18, 30)).toBe(20);
    expect(handedFor(20, 30)).toBe(20);
    // With less money than the next note, cash hands over everything it has.
    expect(handedFor(18, 19)).toBe(19);
    expect(handedFor(18, 18)).toBe(18);
  });

  it('pays while the money covers the bill exactly, and says no below it', () => {
    // The wallet starts with 25: one payment leaves 7, which is less than the bill.
    const timeline = run(pay('wallet'), pay('wallet'));
    const [, first, second] = timeline.steps;
    expect(first?.outcome).toMatchObject({ status: 'accepted', to: 7 });
    expect(second?.outcome).toMatchObject({
      status: 'refused',
      reason: 'not-enough',
      answer: 'low',
      from: 7,
      to: 7,
      handed: null,
    });
    // A refusal keeps the state as it was, object for object.
    expect(second?.state).toBe(first?.state);
    // Three payments by bank transfer leave 6 of 60. A transfer of exactly the money would pass.
    expect(last(...times(3, pay('transfer'))).state.transfer).toEqual({ money: 6 });
  });

  it.each([
    ['card', 3, 'declined', 4],
    ['cash', 2, 'short', 12],
    ['wallet', 2, 'low', 7],
    ['transfer', 4, 'refused', 6],
  ] as const)(
    'lets %s say no in its own words after %i payments',
    (target, count, answer, money) => {
      expect(last(...times(count, pay(target))).outcome).toMatchObject({
        status: 'refused',
        answer,
        from: money,
      });
    },
  );

  it('records what pay returns in the programs, also when it says no', () => {
    expect(last(pay('card')).outcome).toMatchObject({ returned: 'approved' });
    expect(last(pay('cash')).outcome).toMatchObject({ returned: 'handed 20, change 2' });
    expect(last(...times(2, pay('cash'))).outcome).toMatchObject({ returned: 'not enough cash' });
    expect(last(...times(2, pay('wallet'))).outcome).toMatchObject({ returned: 'top up first' });
    expect(last(add('instant'), pay('instant')).outcome).toMatchObject({ returned: 'arrived' });
    expect(payReturned('change', 18)).toBe('handed 18, change 0');
    // Only cash gives change, and cash that pays always hands over notes.
    expect(() => payReturned('change', null)).toThrow('Cash that pays hands over notes');
  });

  it('adds the instant transfer once, and only an object that is missing', () => {
    const { outcome, state } = last(add('instant'));
    expect(outcome).toEqual({ status: 'accepted', type: 'add', target: 'instant' });
    expect(state.instant).toEqual({ money: 60 });
    expect(Object.isFrozen(state.instant)).toBe(true);
    expect(last(add('instant'), add('instant')).outcome).toEqual({
      status: 'refused',
      type: 'add',
      target: 'instant',
      reason: 'added-already',
    });
    expect(last(add('card')).outcome).toMatchObject({ status: 'refused', reason: 'added-already' });
  });

  it('refuses to pay with the instant transfer before it is added', () => {
    const timeline = run(pay('instant'));
    expect(timeline.current.outcome).toEqual({
      status: 'refused',
      type: 'pay',
      target: 'instant',
      reason: 'not-added',
    });
    expect(timeline.current.state).toBe(engine.initialState);
  });

  it('runs the pay of InstantTransfer, which overrides the one of BankTransfer', () => {
    const { outcome } = last(add('instant'), pay('instant'));
    expect(outcome).toMatchObject({
      status: 'accepted',
      owner: 'InstantTransfer',
      overrides: 'BankTransfer',
      answer: 'arrived',
      from: 60,
      to: 42,
    });
    expect(overriddenPay('InstantTransfer')).toBe('BankTransfer');
    expect(overriddenPay('Card')).toBeNull();
  });

  it('lets the instant transfer say no with the rule that both transfers share', () => {
    const instant = last(add('instant'), ...times(4, pay('instant'))).outcome;
    const transfer = last(...times(4, pay('transfer'))).outcome;
    expect(instant).toMatchObject({ status: 'refused', answer: 'refused', from: 6 });
    expect(transfer).toMatchObject({ status: 'refused', answer: 'refused', from: 6 });
  });

  it('keeps each object to itself: paying with one changes no other', () => {
    const { state } = last(add('instant'), pay('instant'));
    expect(state).toEqual({ ...engine.initialState, instant: { money: 42 } });
  });

  it('recognises only commands it knows', () => {
    expect(isPaymentCommand({ type: 'pay', target: 'cash' })).toBe(true);
    expect(isPaymentCommand({ type: 'add', target: 'instant' })).toBe(true);
    expect(isPaymentCommand({ type: 'refund', target: 'cash' })).toBe(false);
    expect(isPaymentCommand({ type: 'pay', target: 'cheque' })).toBe(false);
    expect(isPaymentCommand(null)).toBe(false);
    expect(isPaymentCommand('pay')).toBe(false);
    expect(PAYMENT_OBJECTS).toEqual(['card', 'cash', 'wallet', 'transfer', 'instant']);
  });
});

describe('the code of the checkout', () => {
  it('creates the four ways to pay before anything happens', () => {
    expect(paymentCode(run().current)).toEqual({ statements: PAYMENT_OPENING, region: null });
    expect(PAYMENT_OPENING).toEqual([
      { kind: 'create', name: 'card', type: 'Card', values: [40] },
      { kind: 'create', name: 'cash', type: 'Cash', values: [30] },
      { kind: 'create', name: 'wallet', type: 'Wallet', values: [25] },
      { kind: 'create', name: 'transfer', type: 'BankTransfer', values: [60] },
    ]);
  });

  it('hands an object to the checkout and marks the pay of its class', () => {
    expect(paymentCode(last(pay('cash')))).toEqual({
      statements: [{ kind: 'function', name: 'checkout', objects: ['cash'], values: [18] }],
      region: 'cash-pay',
    });
    expect(paymentCode(last(add('instant'), pay('instant'))).region).toBe('instant-pay');
    expect(payRegion('BankTransfer')).toBe('transfer-pay');
  });

  it('marks a pay that said no, because it ran all the same', () => {
    expect(paymentCode(last(...times(2, pay('cash')))).region).toBe('cash-pay');
  });

  it('marks nothing for requests that the page never offers', () => {
    expect(paymentCode(last(pay('instant'))).region).toBeNull();
    expect(paymentCode(last(add('card'))).region).toBeNull();
  });

  it('adds the instant transfer with one constructor call and marks its class', () => {
    expect(paymentCode(last(add('instant')))).toEqual({
      statements: [{ kind: 'create', name: 'instant', type: 'InstantTransfer', values: [60] }],
      region: 'instant',
    });
  });
});

describe('the narration of the checkout', () => {
  it('opens with the bill', () => {
    expect(narratePayments(run().current)).toEqual([{ id: 'opened', bill: 18 }]);
  });

  it('tells whose pay ran and what it answered', () => {
    expect(narratePayments(last(pay('card')))).toEqual([
      { id: 'own', target: 'card' },
      { id: 'approved', bill: 18, left: 22 },
    ]);
    expect(narratePayments(last(pay('cash')))).toEqual([
      { id: 'own', target: 'cash' },
      { id: 'change', handed: 20, change: 2, left: 12 },
    ]);
    expect(narratePayments(last(pay('wallet')))[1]).toEqual({ id: 'paid', bill: 18, left: 7 });
    expect(narratePayments(last(pay('transfer')))[1]).toEqual({
      id: 'pending',
      bill: 18,
      left: 42,
    });
  });

  it('names the pay that did not run because the instant transfer overrides it', () => {
    expect(narratePayments(last(add('instant'), pay('instant')))).toEqual([
      { id: 'overrides', target: 'instant', base: 'BankTransfer' },
      { id: 'arrived', bill: 18, left: 42 },
    ]);
  });

  it.each([
    ['card', 3, 'declined', 4],
    ['cash', 2, 'short', 12],
    ['wallet', 2, 'low', 7],
    ['transfer', 4, 'refused', 6],
  ] as const)('lets %s say no with the money it has', (target, count, id, money) => {
    expect(narratePayments(last(...times(count, pay(target))))[1]).toEqual({ id, target, money });
  });

  it('tells about adding, and about requests that the page never offers', () => {
    expect(narratePayments(last(add('instant')))).toEqual([{ id: 'added', target: 'instant' }]);
    expect(narratePayments(last(add('cash')))).toEqual([{ id: 'added-already', target: 'cash' }]);
    expect(narratePayments(last(pay('instant')))).toEqual([{ id: 'not-added', target: 'instant' }]);
  });
});

describe('the media player of the transfer step', () => {
  it('runs the play of Media for a song, which writes none', () => {
    expect(playCall('song')).toEqual({
      searched: ['song', 'media'],
      ran: 'media',
      overridden: null,
      way: 'start',
    });
  });

  it.each([
    ['film', 'subtitles'],
    ['podcast', 'resume'],
    ['radio', 'live'],
  ] as const)('runs the own play of the %s, which overrides the one of Media', (item, way) => {
    expect(playCall(item)).toEqual({ searched: [item], ran: item, overridden: 'media', way });
  });

  it('plays an item with one call', () => {
    expect(MEDIA_ITEMS).toEqual(['song', 'film', 'podcast', 'radio']);
    expect(playStatement('podcast')).toEqual({
      kind: 'call',
      name: 'podcast',
      method: 'play',
      values: [],
    });
  });
});
