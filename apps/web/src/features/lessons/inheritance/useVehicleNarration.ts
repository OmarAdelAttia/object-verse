import {
  CLASS_OF,
  VEHICLE_RULES,
  narrateVehicles,
  type VehicleNarration,
  type VehicleStep,
} from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { numberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';

/**
 * Phrases a recorded step of the vehicle family in the language of the page, one sentence each. A
 * method that no class of the family writes stops a program in some languages and is refused by the
 * compiler in others, so that sentence follows the chosen programming language. Methods and the
 * word that calls the class above are named as that language writes them: `accelerate` and `super`
 * in Java, `Accelerate` and `base` in C#.
 */
export function useVehicleNarration(): (step: VehicleStep) => readonly string[] {
  const locale = useLocale();
  const { t } = useTranslation('inheritance', { lng: locale });
  const adapter = useLanguageAdapter();
  const language = adapter.id;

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
              method: adapter.member(message.method),
              found: message.owner,
            });
          case 'own':
            return t('narration.own', {
              owner: CLASS_OF[message.target],
              method: adapter.member(message.method),
              replaces: message.replaces ?? 'none',
            });
          case 'super':
            return t('narration.super', {
              owner: CLASS_OF[message.target],
              method: adapter.member(message.method),
              base: message.base,
              keyword: adapter.syntax.superWord,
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
              method: adapter.member(message.method),
              language,
            });
          case 'not-built':
          case 'built-already':
            return t(`narration.${message.id}`, { target: message.target });
        }
      };
      return narrateVehicles(step).map(phrase);
    },
    [t, locale, adapter, language],
  );
}
