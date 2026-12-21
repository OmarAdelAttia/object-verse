import {
  CAR_FIELDS,
  CAR_RULES,
  carLetter,
  type CarField,
  type CarSnapshot,
  type FactoryStep,
} from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { StateTable } from '@/features/visualizer/StateTable.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';

interface CarStateTableProps {
  readonly step: FactoryStep;
  /** Shows names and values as the source code writes them. */
  readonly asCode: boolean;
}

/** The state of every car at one step of a recording. */
export function CarStateTable({ step: { state, outcome }, asCode }: CarStateTableProps) {
  const { t } = useTranslation();
  const adapter = useLanguageAdapter();

  const hasChanged = (car: CarSnapshot, field: CarField): boolean =>
    outcome?.status === 'accepted' &&
    outcome.carId === car.id &&
    outcome.changes.some((change) => change.field === field);

  const describe = (car: CarSnapshot, field: CarField): string => {
    if (asCode) return adapter.literal(car[field]);
    switch (field) {
      case 'color':
        return t('cars.paint', { color: car.color });
      case 'engineOn':
        return t('cars.engine', { on: String(car.engineOn) });
      case 'speed':
        return t('cars.speed', { speed: car.speed });
      case 'fuel':
        return t('cars.fuel', { fuel: car.fuel, max: CAR_RULES.tankSize });
    }
  };

  return (
    <StateTable
      caption={t('workbench.stateCaption')}
      emptyNote={t('workbench.emptyState')}
      asCode={asCode}
      fields={CAR_FIELDS.map((field) =>
        asCode ? adapter.identifier(field) : t(`cars.fields.${field}`),
      )}
      objects={state.cars.map((car) => ({
        id: car.id,
        name: t('cars.name', { car: carLetter(car.serial) }),
        identity: t('workbench.identityValue', { serial: car.serial }),
        values: CAR_FIELDS.map((field) => ({
          text: describe(car, field),
          isChanged: hasChanged(car, field),
        })),
      }))}
    />
  );
}
