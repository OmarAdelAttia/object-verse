import { paymentCode } from '@objectverse/simulation-engine';
import { Lesson } from '@/features/learning/Lesson.tsx';
import { CheckoutControls } from './CheckoutControls.tsx';
import { CheckoutStage } from './CheckoutStage.tsx';
import { examples } from './examples.ts';
import { PaymentState } from './PaymentState.tsx';
import { PlayerLab } from './PlayerLab.tsx';
import { usePaymentSession } from './session.ts';
import { usePaymentNarration } from './usePaymentNarration.ts';

/**
 * Each payment plays once and ends by itself in under two seconds, and nothing moves between
 * payments. So nothing needs a button that stops movement.
 */
export default function PolymorphismLesson() {
  return (
    <Lesson
      session={usePaymentSession}
      examples={examples}
      codeOf={paymentCode}
      narrate={usePaymentNarration()}
      Stage={CheckoutStage}
      Controls={CheckoutControls}
      ObjectState={PaymentState}
      TransferPicture={PlayerLab}
    />
  );
}
