import { Plus } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { Blueprint } from '@/features/cars/Blueprint.tsx';
import { CarLines } from '@/features/cars/CarLines.tsx';
import { MotionProvider } from '@/features/visualizer/MotionProvider.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useIsMedium } from '@/hooks/useMediaQuery.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { CarBay } from './CarBay.tsx';
import styles from './CarStage.module.scss';
import { selectedCar, useCarSession } from './session.ts';

/** The blueprint until a car exists, then every car side by side with the blueprint above them. */
export function CarStage({ isPaused }: { readonly isPaused: boolean }) {
  const { t } = useTranslation();
  const groupName = useId();
  const isMedium = useIsMedium();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const { state, command, outcome } = useCarSession((session) => session.timeline.current);
  const selected = useCarSession(selectedCar);
  const { run, select } = useCarSession.getState();
  const touchedCar = outcome?.status === 'accepted' ? outcome.carId : null;

  return (
    <MotionProvider>
      <div className={styles.stage}>
        <div className={styles.classBar}>
          <svg viewBox="20 30 446 152" className={styles.miniature} aria-hidden="true">
            <CarLines simple />
          </svg>
          {isDeveloper ? <code dir="ltr">class Car</code> : <span>{t('blueprint.title')}</span>}
          <Button
            size="small"
            className={styles.build ?? ''}
            onClick={() => run({ type: 'manufacture' })}
          >
            <Plus size="1rem" aria-hidden="true" />
            {t('actions.build')}
          </Button>
        </div>

        {state.cars.length === 0 ? (
          <div className={styles.sheet}>
            <Blueprint
              layout={isMedium ? 'wide' : 'narrow'}
              codeName={isDeveloper ? adapter.identifier : undefined}
              isDrawing
            />
          </div>
        ) : (
          <div
            role="radiogroup"
            aria-label={t('workbench.stage')}
            className={styles.bays}
            data-count={state.cars.length}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {state.cars.map((car) => (
                <m.div
                  key={car.id}
                  className={styles.slot}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                >
                  <CarBay
                    car={car}
                    groupName={groupName}
                    isSelected={car === selected}
                    onSelect={() => select(car.id)}
                    isUnchanged={touchedCar !== null && touchedCar !== car.id}
                    isAssembling={command?.type === 'manufacture' && touchedCar === car.id}
                    isPaused={isPaused}
                  />
                </m.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </MotionProvider>
  );
}
