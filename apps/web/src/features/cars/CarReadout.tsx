import { CAR_RULES, type CarSnapshot } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import styles from './CarReadout.module.scss';

interface CarReadoutProps {
  readonly car: CarSnapshot;
  readonly showFuel?: boolean;
}

/** The dashboard below a car: its state in words and numbers. */
export function CarReadout({ car, showFuel = true }: CarReadoutProps) {
  const { t } = useTranslation();
  return (
    <dl className={styles.readout}>
      <div>
        <dt>{t('cars.fields.engineOn')}</dt>
        <dd data-on={car.engineOn}>{t('cars.engine', { on: String(car.engineOn) })}</dd>
      </div>
      <div>
        <dt>{t('cars.fields.speed')}</dt>
        <dd>{t('cars.speed', { speed: car.speed })}</dd>
      </div>
      {showFuel && (
        <div>
          <dt>{t('cars.fields.fuel')}</dt>
          <dd>
            <span className="visuallyHidden">
              {t('cars.fuel', { fuel: car.fuel, max: CAR_RULES.tankSize })}
            </span>
            <FuelGauge fuel={car.fuel} />
          </dd>
        </div>
      )}
    </dl>
  );
}

function FuelGauge({ fuel }: { readonly fuel: number }) {
  return (
    <span className={styles.gauge} aria-hidden="true">
      {Array.from({ length: CAR_RULES.tankSize }, (_unused, index) => (
        <i key={index} data-filled={index < fuel} />
      ))}
    </span>
  );
}
