import {
  CLASS_OF,
  VEHICLE_RULES,
  narrateVehicles,
  type VehicleNarration,
  type VehicleStep,
} from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { numberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';

/** Phrases a recorded step of the vehicle family in the language of the page, one sentence each. */
export function useVehicleNarration(): (step: VehicleStep) => readonly string[] {
  const locale = useLocale();
  const { t } = useTranslation('inheritance', { lng: locale });

  return useCallback(
    (step) => {
      const number = numberFormat(locale);
      const capacity = number(VEHICLE_RULES.capacity);
      const phrase = (message: VehicleNarration): string => {
        switch (message.id) {
          case 'opened':
            return t('narration.opened');
          case 'built':
            return t('narration.built', {
              target: message.target,
              owner: CLASS_OF[message.target],
              count: message.wheels,
              shown: number(message.wheels),
              bed: message.own.length > 0 ? 'yes' : 'no',
            });
          case 'inherited':
            return t('narration.inherited', {
              owner: CLASS_OF[message.target],
              method: message.method,
              found: message.owner,
            });
          case 'own':
            return t('narration.own', {
              owner: CLASS_OF[message.target],
              method: message.method,
              replaces: message.replaces ?? 'none',
            });
          case 'super':
            return t('narration.super', {
              owner: CLASS_OF[message.target],
              method: message.method,
              base: message.base,
            });
          case 'faster':
            return t('narration.faster', {
              target: message.target,
              from: number(message.from),
              to: number(message.to),
            });
          case 'top-speed':
            return t('narration.top-speed', {
              target: message.target,
              speed: number(message.speed),
            });
          case 'stopped':
            return t('narration.stopped', { target: message.target, from: number(message.from) });
          case 'standing':
            return t('narration.standing', { target: message.target });
          case 'honked':
            return t('narration.honked', {
              target: message.target,
              horn: message.sounds.join('-'),
            });
          case 'loaded':
          case 'full':
            return t(`narration.${message.id}`, { count: number(message.cargo), capacity });
          case 'no-such-method':
            return t('narration.no-such-method', {
              owner: CLASS_OF[message.target],
              method: message.method,
            });
          case 'not-built':
          case 'built-already':
            return t(`narration.${message.id}`, { target: message.target });
        }
      };
      return narrateVehicles(step).map(phrase);
    },
    [t, locale],
  );
}
