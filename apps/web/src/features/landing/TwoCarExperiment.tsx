import { carLetter } from '@objectverse/simulation-engine';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { RichText } from '@/components/RichText.tsx';
import { Blueprint } from '@/features/cars/Blueprint.tsx';
import { CarReadout } from '@/features/cars/CarReadout.tsx';
import { CarScene } from '@/features/cars/CarScene.tsx';
import { twoParkedCars } from '@/features/cars/twoParkedCars.ts';
import { PauseMovement } from '@/features/visualizer/PauseMovement.tsx';
import { UnchangedTag } from '@/features/visualizer/UnchangedTag.tsx';
import { LessonButton } from './LessonButton.tsx';
import styles from './TwoCarExperiment.module.scss';

const PREDICTIONS = ['starts-too', 'stays-off', 'not-sure'] as const;

const PARKED = twoParkedCars();
const CAR_A_STARTED = PARKED.dispatch({ type: 'start', carId: 'car-1' });

/** The first exercise of the course, playable before any explanation. */
export function TwoCarExperiment() {
  const { t } = useTranslation();
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const { cars } = (hasAnswered ? CAR_A_STARTED : PARKED).current.state;

  // The buttons are replaced by the result, so the focus moves to what took their place.
  const strip = useRef<HTMLDivElement>(null);
  const show = (answered: boolean) => {
    setHasAnswered(answered);
    strip.current?.focus({ preventScroll: true });
  };

  return (
    <section aria-label={t('landing.experiment')} className={styles.experiment}>
      <div className={styles.class}>
        <p>
          <b>{t('blueprint.title')}</b> <span>{t('blueprint.subtitle')}</span>
        </p>
        <Blueprint layout="narrow" isDrawing />
      </div>
      {cars.map((car) => (
        <div key={car.id} className={styles.object}>
          <p>
            <b>{t('cars.name', { car: carLetter(car.serial) })}</b>
            {hasAnswered && !car.engineOn && <UnchangedTag />}
          </p>
          <CarScene car={car} isAssembling isPaused={isPaused} />
          <CarReadout car={car} showFuel={false} />
        </div>
      ))}

      <div ref={strip} tabIndex={-1} className={styles.strip}>
        <div role="status">
          {hasAnswered ? (
            <>
              <p className={styles.question}>{t('landing.resultTitle')}</p>
              <p>
                <RichText>{t('landing.resultText')}</RichText>
              </p>
            </>
          ) : (
            <p className={styles.question}>{t('landing.question')}</p>
          )}
        </div>
        <div className={styles.buttons}>
          {hasAnswered ? (
            <>
              <LessonButton />
              <Button onClick={() => show(false)}>{t('landing.again')}</Button>
              <PauseMovement isLively isPaused={isPaused} onChange={setIsPaused} />
            </>
          ) : (
            PREDICTIONS.map((prediction) => (
              <Button key={prediction} onClick={() => show(true)}>
                {t(`landing.options.${prediction}`)}
              </Button>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
