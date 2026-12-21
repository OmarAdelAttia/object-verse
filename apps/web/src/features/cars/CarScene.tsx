import type { CarSnapshot } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { useMotionLevel } from '@/hooks/useMotionLevel.ts';
import styles from './CarScene.module.scss';
import { PaintedCar } from './PaintedCar.tsx';
import { useDrive } from './useDrive.ts';

interface CarSceneProps {
  readonly car: CarSnapshot;
  readonly isAssembling?: boolean;
  /** Stops everything that moves by itself (WCAG 2.2.2). */
  readonly isPaused?: boolean;
}

/**
 * One car on its piece of road. The car stays in place and the world passes by, so two cars can be
 * compared at any speed. Without movement, lines behind the car stand for its speed.
 */
export function CarScene({ car, isAssembling = false, isPaused = false }: CarSceneProps) {
  const { t } = useTranslation();
  const level = useMotionLevel();
  const isMoving = level === 'full' && !isPaused;
  const { skylineRef, roadRef, ...movingParts } = useDrive(car.speed, isMoving);

  return (
    <div
      className={styles.scene}
      role="img"
      aria-label={t('cars.picture', {
        color: car.color,
        on: String(car.engineOn),
        speed: car.speed,
      })}
    >
      <div ref={skylineRef} className={styles.skyline} />
      <div className={styles.road}>
        <div ref={roadRef} className={styles.dashes} />
      </div>
      <div className={styles.car}>
        {!isMoving && car.speed > 0 && <SpeedLines speed={car.speed} />}
        <PaintedCar
          color={car.color}
          engineOn={car.engineOn}
          {...movingParts}
          isAssembling={isAssembling && level !== 'off'}
          isLively={isMoving}
        />
      </div>
    </div>
  );
}

const SPEED_LINE_HEIGHTS = [38, 62, 50, 74, 30, 68];

/** One line for every 10 km/h. */
function SpeedLines({ speed }: { readonly speed: number }) {
  return (
    <div className={styles.speedLines}>
      {SPEED_LINE_HEIGHTS.slice(0, speed / 10).map((top, index) => (
        <i
          key={top}
          style={{
            insetBlockStart: `${top}%`,
            inlineSize: `calc(${7 + index * 1.2} * var(--unit))`,
          }}
        />
      ))}
    </div>
  );
}
