import {
  narrateCoffee,
  type CoffeeNarration,
  type CoffeeStep,
} from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { numberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';

/** Phrases a recorded step of the coffee machines in the language of the page, one sentence each. */
export function useCoffeeNarration(): (step: CoffeeStep) => readonly string[] {
  const locale = useLocale();
  const { t } = useTranslation('abstraction', { lng: locale });

  return useCallback(
    (step) => {
      const number = numberFormat(locale);
      const cups = (water: number) => ({ count: water, shown: number(water) });
      const phrase = (message: CoffeeNarration): string => {
        switch (message.id) {
          case 'opened':
            return t('narration.opened', cups(message.water));
          case 'brewed':
          case 'filled':
            return t(`narration.${message.id}`, { target: message.target, ...cups(message.water) });
          case 'empty':
          case 'by-hand':
          case 'full-already':
            return t(`narration.${message.id}`, { target: message.target });
          case 'no-such-step':
            return t('narration.no-such-step', { target: message.target, step: message.step });
        }
      };
      return narrateCoffee(step).map(phrase);
    },
    [t, locale],
  );
}
