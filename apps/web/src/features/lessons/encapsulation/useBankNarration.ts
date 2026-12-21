import { narrateBank, type BankNarration, type BankStep } from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n/useLocale.ts';
import { amountFormat } from './amounts.ts';

/** Phrases a recorded step of the bank in the language of the page, one sentence per message. */
export function useBankNarration(): (step: BankStep) => readonly string[] {
  const locale = useLocale();
  const { t } = useTranslation('encapsulation', { lng: locale });

  return useCallback(
    (step) => {
      const { plain } = amountFormat(locale);
      const phrase = (message: BankNarration): string => {
        switch (message.id) {
          case 'opened':
            return t('narration.opened', { balance: plain(message.balance) });
          case 'written':
            return t('narration.written', { from: plain(message.from), to: plain(message.to) });
          case 'deposited':
          case 'withdrawn':
            return t(`narration.${message.id}`, {
              target: message.target,
              amount: plain(message.amount),
              from: plain(message.from),
              to: plain(message.to),
            });
          case 'refused':
            return t(`narration.refused.${message.reason}`, {
              amount: plain(message.amount),
              balance: plain(message.balance),
              limit: plain(message.limit),
            });
          case 'unchecked':
            return t('narration.unchecked', { amount: plain(message.amount) });
          case 'below-zero':
            return t('narration.below-zero', { balance: plain(message.balance) });
          case 'history-differs':
            return t('narration.history-differs', {
              balance: plain(message.balance),
              total: plain(message.total),
            });
        }
      };
      return narrateBank(step).map(phrase);
    },
    [t, locale],
  );
}
