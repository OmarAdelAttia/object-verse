import { PAYMENT_OBJECTS } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { StateTable } from '@/features/visualizer/StateTable.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { LOCALES } from '@/i18n/locales.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { paymentOf } from './checkoutPicture.ts';
import { usePaymentSession } from './session.ts';

/**
 * The table shows every value with the direction of its first letter. A value in a language that is
 * written from right to left therefore starts with this mark, because it begins with a number.
 */
const RIGHT_TO_LEFT_MARK = '\u200f';

/**
 * The money of every way to pay at the current step. A way to pay that said no keeps its money, so
 * only a payment that went through marks a change. Developers read the name of the getter and the
 * value as the code writes it.
 */
export function PaymentState() {
  const locale = useLocale();
  const { t } = useTranslation('polymorphism', { lng: locale });
  const { t: tUi } = useTranslation();
  const lead = LOCALES[locale].direction === 'rtl' ? RIGHT_TO_LEFT_MARK : '';
  const number = useNumberFormat();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const step = usePaymentSession((session) => session.timeline.current);
  const payment = paymentOf(step);

  return (
    <StateTable
      caption={t('state.caption')}
      emptyNote={t('state.empty')}
      asCode={isDeveloper}
      fields={[isDeveloper ? adapter.identifier('money') : t('state.money')]}
      objects={PAYMENT_OBJECTS.flatMap((object, index) => {
        const snapshot = step.state[object];
        if (!snapshot) return [];
        const { money } = snapshot;
        return [
          {
            id: object,
            name: t(`objects.${object}`),
            identity: tUi('workbench.identityValue', { serial: index + 1 }),
            values: [
              {
                text: isDeveloper ? adapter.literal(money) : lead + number(money),
                isChanged: payment?.target === object && payment.from !== payment.to,
              },
            ],
          },
        ];
      })}
    />
  );
}
