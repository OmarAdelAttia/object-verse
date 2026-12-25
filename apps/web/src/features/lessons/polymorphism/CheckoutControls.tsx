import { PAYMENT_OBJECTS, PAYMENT_RULES } from '@objectverse/simulation-engine';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { SegmentedControl } from '@/components/SegmentedControl.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { requestCode } from './checkoutPicture.ts';
import styles from './CheckoutControls.module.scss';
import { handedOver, offersInstant, usePaymentSession } from './session.ts';

/**
 * The learner chooses what to hand over and presses one button, which is the same for every way to
 * pay, as the checkout is. Paying stays possible when the money is short, because how each way to
 * pay says no is part of what the lesson shows.
 */
export function CheckoutControls() {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const number = useNumberFormat();
  const state = usePaymentSession((session) => session.timeline.current.state);
  const target = usePaymentSession(handedOver);
  const isInstantOffered = usePaymentSession(offersInstant);
  const payButton = useRef<HTMLButtonElement>(null);
  const options = PAYMENT_OBJECTS.filter((object) => state[object] !== null).map((object) => ({
    value: object,
    label: isDeveloper ? adapter.identifier(object) : t(`kinds.${object}`),
  }));

  const add = () => {
    const session = usePaymentSession.getState();
    session.run({ type: 'add', target: 'instant' });
    session.select('instant');
    // The pressed button is gone. The focus moves on to paying with what was added, which is what
    // the learner does next, so that it is not lost.
    payButton.current?.focus({ preventScroll: true });
  };

  return (
    <div className={styles.controls}>
      <SegmentedControl
        legend={t('controls.handOver')}
        options={options}
        value={target}
        onChange={(object) => usePaymentSession.getState().select(object)}
        showLegend
      />
      <div className={styles.actions}>
        <Button
          ref={payButton}
          variant="primary"
          onClick={() => usePaymentSession.getState().run({ type: 'pay', target })}
        >
          {isDeveloper ? (
            <InlineCode code={requestCode(adapter, { type: 'pay', target })} />
          ) : (
            t('controls.pay', { bill: number(PAYMENT_RULES.bill) })
          )}
        </Button>
        {isInstantOffered && state.instant === null && (
          <Button onClick={add}>
            {isDeveloper ? (
              <InlineCode code={requestCode(adapter, { type: 'add', target: 'instant' })} />
            ) : (
              t('controls.add')
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
