import type { LessonOutline } from '@objectverse/educational-content';
import {
  PAYMENT_OBJECTS,
  PAYMENT_RULES,
  PaymentEngine,
  isPaymentCommand,
  type PaymentCommand,
  type PaymentObject,
  type PaymentOutcome,
  type PaymentsState,
  type PaymentStep,
} from '@objectverse/simulation-engine';
import outline from '@content/lessons/polymorphism/outline.json';
import {
  createLessonSession,
  type LessonSession,
  type LessonSimulation,
} from '@/stores/createLessonSession.ts';

export const paymentSimulation: LessonSimulation<PaymentsState, PaymentCommand, PaymentOutcome> = {
  outline: outline as LessonOutline,
  engine: new PaymentEngine(),
  isCommand: isPaymentCommand,
  tasksAchievedBy,
  // Each way to pay answers once, and cash says no on its second turn. Then the instant transfer is
  // added and pays, and the ordinary transfer that pays after it is still pending.
  exampleRun: [
    { type: 'pay', target: 'card' },
    { type: 'pay', target: 'cash' },
    { type: 'pay', target: 'wallet' },
    { type: 'pay', target: 'transfer' },
    { type: 'pay', target: 'cash' },
    { type: 'add', target: 'instant' },
    { type: 'pay', target: 'instant' },
    { type: 'pay', target: 'transfer' },
  ],
  prediction: {
    setup: [{ type: 'add', target: 'instant' }],
    // The answers differ in what happens to the money, so the transfer must still be able to pay.
    isReady: ({ instant }) => instant !== null && instant.money >= PAYMENT_RULES.bill,
    // Learners reach the question before they can add the instant transfer. Adding it keeps the
    // payments of the first two steps, which a fresh start would throw away.
    prepare: ({ instant }) => (instant === null ? [{ type: 'add', target: 'instant' }] : []),
    event: { type: 'pay', target: 'instant' },
  },
};

/**
 * A payment counts when a `pay` method ran, also when it said no, because the tasks are about whose
 * method answers. The first step asks for each of the four ways to pay, the second for cash and the
 * wallet saying no. The experiment asks for the ordinary transfer once the instant one exists, and
 * for the instant transfer saying no.
 */
export function tasksAchievedBy({ state, outcome }: PaymentStep): readonly string[] {
  if (!outcome || !('owner' in outcome)) return [];
  const { target, status } = outcome;
  const tasks: string[] = [];
  if (target !== 'instant') tasks.push(`pay-${target}`);
  if (status === 'refused' && (target === 'cash' || target === 'wallet' || target === 'instant')) {
    tasks.push(`refuse-${target}`);
  }
  if (target === 'transfer' && state.instant !== null) tasks.push('compare-transfer');
  return tasks;
}

export type PaymentSession = LessonSession<PaymentsState, PaymentCommand, PaymentOutcome>;

export const usePaymentSession = createLessonSession(paymentSimulation);

/**
 * The way to pay that the learner holds out to the checkout. A choice that does not exist at the
 * current step, such as the instant transfer before it was added, falls back to the object of the
 * latest payment, and then to the card.
 */
export function handedOver({ timeline, selected }: PaymentSession): PaymentObject {
  const { state, outcome } = timeline.current;
  const chosen = PAYMENT_OBJECTS.find((object) => object === selected);
  if (chosen && state[chosen]) return chosen;
  const latest = outcome?.target;
  if (latest && state[latest]) return latest;
  return 'card';
}

/**
 * The first two steps are about the four ways to pay that the shop has. The instant transfer comes
 * with the prediction, so it is offered from there on, and an empty place waits for it.
 */
export const offersInstant = ({ progress }: PaymentSession): boolean =>
  progress.lastStep !== 'checkout' && progress.lastStep !== 'refusal';
