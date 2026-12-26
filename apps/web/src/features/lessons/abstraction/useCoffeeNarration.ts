import {
  narrateCoffee,
  type CoffeeNarration,
  type CoffeeStep,
} from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { numberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';

/**
 * Phrases a recorded step of the coffee machines in the language of the page, one sentence each. A
 * step that a machine does not offer stops a program in some languages and is refused by the
 * compiler in others, so that sentence follows the chosen programming language.
 */
export function useCoffeeNarration(): (step: CoffeeStep) => readonly string[] {
  const locale = useLocale();
  const { t } = useTranslation('abstraction', { lng: locale });
  const language = useLanguageAdapter().id;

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
            return t('narration.no-such-step', {
              target: message.target,
              step: message.step,
              language,
            });
        }
      };
      return narrateCoffee(step).map(phrase);
    },
    [t, locale, language],
  );
}
