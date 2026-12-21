import {
  CAR_RULES,
  LOT_CAPACITY,
  narrate,
  type FactoryStep,
  type NarrationMessage,
} from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { formatList, useLocale } from '@/i18n/useLocale.ts';

/** Phrases a recorded step in the language of the page, one sentence per message. */
export function useCarNarration(): (step: FactoryStep) => readonly string[] {
  const { t } = useTranslation();
  const locale = useLocale();

  return useCallback(
    (step) => {
      const phrase = (message: NarrationMessage): string => {
        switch (message.id) {
          case 'unaffected':
            return t('narration.unaffected', {
              cars: formatList(locale, message.cars),
              count: message.cars.length,
            });
          case 'refused':
            return t(`narration.refused.${message.reason}`, {
              car: message.car,
              maxSpeed: CAR_RULES.maxSpeed,
              capacity: LOT_CAPACITY,
            });
          default: {
            const { id, ...values } = message;
            return t(`narration.${id}`, { ...values, max: CAR_RULES.tankSize });
          }
        }
      };
      return narrate(step).map(phrase);
    },
    [t, locale],
  );
}
