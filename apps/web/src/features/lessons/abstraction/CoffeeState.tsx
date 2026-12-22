import { COFFEE_OBJECTS } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { StateTable } from '@/features/visualizer/StateTable.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { LOCALES } from '@/i18n/locales.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { useCoffeeSession } from './session.ts';

/**
 * The table shows every value with the direction of its first letter. A value in a language that is
 * written from right to left therefore starts with this mark, because it may begin with a number.
 */
const RIGHT_TO_LEFT_MARK = '\u200f';

/**
 * The water of both machines at the current step. It is all the state they have: the steps inside
 * are behavior, which the code tab shows. Developers read the value as the code writes it.
 */
export function CoffeeState() {
  const locale = useLocale();
  const { t } = useTranslation('abstraction', { lng: locale });
  const { t: tUi } = useTranslation();
  const lead = LOCALES[locale].direction === 'rtl' ? RIGHT_TO_LEFT_MARK : '';
  const number = useNumberFormat();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const { state, outcome } = useCoffeeSession((session) => session.timeline.current);

  return (
    <StateTable
      caption={t('state.caption')}
      asCode={isDeveloper}
      fields={[isDeveloper ? adapter.identifier('water') : t('state.water')]}
      objects={COFFEE_OBJECTS.map((object, index) => {
        const { water } = state[object];
        const isChanged =
          outcome?.status === 'accepted' &&
          outcome.target === object &&
          outcome.from !== outcome.to;
        return {
          id: object,
          name: t(`objects.${object}`),
          identity: tUi('workbench.identityValue', { serial: index + 1 }),
          values: [
            {
              text: isDeveloper
                ? adapter.literal(water)
                : lead + t('state.cups', { count: water, shown: number(water) }),
              isChanged,
            },
          ],
        };
      })}
    />
  );
}
