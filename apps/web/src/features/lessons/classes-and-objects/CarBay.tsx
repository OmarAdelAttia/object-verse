import { carLetter, type CarSnapshot } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { CarReadout } from '@/features/cars/CarReadout.tsx';
import { CarScene } from '@/features/cars/CarScene.tsx';
import { UnchangedTag } from '@/features/visualizer/UnchangedTag.tsx';
import styles from './CarBay.module.scss';

interface CarBayProps {
  readonly car: CarSnapshot;
  readonly groupName: string;
  readonly isSelected: boolean;
  readonly onSelect: () => void;
  readonly isUnchanged: boolean;
  readonly isAssembling: boolean;
  readonly isPaused: boolean;
}

/** One object in the workshop. The whole bay is the label of a radio button that selects it. */
export function CarBay({
  car,
  groupName,
  isSelected,
  onSelect,
  isUnchanged,
  isAssembling,
  isPaused,
}: CarBayProps) {
  const { t } = useTranslation();
  return (
    <div className={styles.bay} data-selected={isSelected}>
      <div className={styles.plate}>
        <label className={styles.name}>
          <input type="radio" name={groupName} checked={isSelected} onChange={onSelect} />
          {t('cars.name', { car: carLetter(car.serial) })}
        </label>
        {isUnchanged && <UnchangedTag />}
      </div>
      <div className={styles.scene}>
        <CarScene car={car} isAssembling={isAssembling} isPaused={isPaused} />
      </div>
      <CarReadout car={car} />
    </div>
  );
}
