import {
  STARTING_MONEY,
  narratePayments,
  type PaymentNarration,
  type PaymentStep,
} from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { numberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';

/** Phrases a recorded step of the checkout in the language of the page, one sentence each. */
export function usePaymentNarration(): (step: PaymentStep) => readonly string[] {
  const locale = useLocale();
  const { t } = useTranslation('polymorphism', { lng: locale });

  return useCallback(
    (step) => {
      const number = numberFormat(locale);
      const phrase = (message: PaymentNarration): string => {
        switch (message.id) {
          case 'opened':
            return t('narration.opened', { bill: number(message.bill) });
          case 'own':
            return t('narration.own', { target: message.target });
          case 'overrides':
            return t('narration.overrides');
          case 'approved':
          case 'paid':
          case 'pending':
          case 'arrived':
            return t(`narration.${message.id}`, {
              bill: number(message.bill),
              left: number(message.left),
            });
          case 'change':
            return t('narration.change', {
              handed: number(message.handed),
              change: number(message.change),
              left: number(message.left),
            });
          case 'declined':
          case 'short':
          case 'low':
          case 'refused':
            return t(`narration.${message.id}`, {
              target: message.target,
              money: number(message.money),
            });
          case 'added':
            return t('narration.added', { money: number(STARTING_MONEY[message.target]) });
          case 'not-added':
          case 'added-already':
            return t(`narration.${message.id}`);
        }
      };
      return narratePayments(step).map(phrase);
    },
    [t, locale],
  );
}
