import {
  VEHICLE_OBJECTS,
  VEHICLE_RULES,
  type VehicleSnapshot,
} from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { StateTable, type InspectedValue } from '@/features/visualizer/StateTable.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { LOCALES } from '@/i18n/locales.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { useVehicleSession } from './session.ts';

/**
 * The table shows every value with the direction of its first letter. A value in a language that is
 * written from right to left therefore starts with this mark, because it may begin with a number.
 */
const RIGHT_TO_LEFT_MARK = '\u200f';

const FIELDS = ['wheels', 'speed', 'cargo'] as const;

/**
 * The fields of every built object at the current step. Only the truck has a cargo bed, so the
 * other objects say that they have no such field. Developers read the names of the properties and
 * the values as the code writes them.
 */
export function VehicleState() {
  const locale = useLocale();
  const { t } = useTranslation('inheritance', { lng: locale });
  const { t: tUi } = useTranslation();
  const lead = LOCALES[locale].direction === 'rtl' ? RIGHT_TO_LEFT_MARK : '';
  const number = useNumberFormat();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const { state, outcome } = useVehicleSession((session) => session.timeline.current);

  const valueOf = (
    vehicle: VehicleSnapshot,
    field: (typeof FIELDS)[number],
  ): Omit<InspectedValue, 'isChanged'> => {
    const value = vehicle[field];
    if (value === undefined) {
      return { text: isDeveloper ? t('state.noField') : t('state.noBed'), isAbsent: true };
    }
    if (isDeveloper) return { text: adapter.literal(value) };
    const shown = number(value);
    switch (field) {
      case 'wheels':
        return { text: lead + shown };
      case 'speed':
        return { text: lead + t('state.speedValue', { shown }) };
      case 'cargo':
        return {
          text: lead + t('state.cargoValue', { shown, capacity: number(VEHICLE_RULES.capacity) }),
        };
    }
  };

  return (
    <StateTable
      caption={t('state.caption')}
      emptyNote={t('state.empty')}
      asCode={isDeveloper}
      fields={FIELDS.map((field) =>
        isDeveloper ? adapter.identifier(field) : t(`state.${field}`),
      )}
      objects={VEHICLE_OBJECTS.flatMap((object, index) => {
        const vehicle = state[object];
        if (!vehicle) return [];
        const change =
          outcome?.status === 'accepted' && outcome.type !== 'build' && outcome.target === object
            ? outcome.change
            : null;
        return [
          {
            id: object,
            name: t(`objects.${object}`),
            identity: tUi('workbench.identityValue', { serial: index + 1 }),
            values: FIELDS.map((field) => ({
              ...valueOf(vehicle, field),
              isChanged: change?.field === field && change.from !== change.to,
            })),
          },
        ];
      })}
    />
  );
}
