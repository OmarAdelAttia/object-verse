import { carCode, carLetter, type CarOperation } from '@objectverse/simulation-engine';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { CarScene } from '@/features/cars/CarScene.tsx';
import { CarStateTable } from '@/features/cars/CarStateTable.tsx';
import { twoParkedCars } from '@/features/cars/twoParkedCars.ts';
import { useCarNarration } from '@/features/cars/useCarNarration.ts';
import { CodeView } from '@/features/code/CodeView.tsx';
import { LanguageSwitch } from '@/features/code/LanguageSwitch.tsx';
import { collectStatements } from '@/features/code/collectStatements.ts';
import { PauseMovement } from '@/features/visualizer/PauseMovement.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import styles from './FourViews.module.scss';

const OPERATIONS: readonly CarOperation[] = ['start', 'accelerate', 'brake', 'switch-off'];

/** One recording, shown as a picture, as state, as code and in words. */
export function FourViews() {
  const { t } = useTranslation();
  const [timeline, setTimeline] = useState(twoParkedCars);
  const [isPaused, setIsPaused] = useState(false);
  const narrate = useCarNarration();
  const adapter = useLanguageAdapter();
  const statements = timeline.steps.map((step) => carCode(step).statements);
  const program = collectStatements(statements, timeline.cursor, adapter);
  const step = timeline.current;
  const { cars } = step.state;

  return (
    <div className={styles.views}>
      <div
        role="group"
        aria-label={t('workbench.controls', { car: 'A' })}
        className={styles.controls}
      >
        <b>{t('cars.name', { car: 'A' })}</b>
        {OPERATIONS.map((operation) => (
          <Button
            key={operation}
            size="small"
            onClick={() => setTimeline(timeline.dispatch({ type: operation, carId: 'car-1' }))}
          >
            {t(`actions.${operation}`)}
          </Button>
        ))}
        <Button size="small" variant="quiet" onClick={() => setTimeline(twoParkedCars())}>
          {t('landing.reset')}
        </Button>
      </div>

      <View
        title={t('landing.views.picture')}
        tools={
          <PauseMovement
            isLively={cars.some(({ engineOn }) => engineOn)}
            isPaused={isPaused}
            onChange={setIsPaused}
          />
        }
      >
        <div className={styles.cars}>
          {cars.map((car) => (
            <div key={car.id}>
              <span>{t('cars.name', { car: carLetter(car.serial) })}</span>
              <CarScene car={car} isPaused={isPaused} />
            </div>
          ))}
        </div>
      </View>
      <View title={t('landing.views.state')}>
        <CarStateTable step={step} asCode={false} />
      </View>
      <View title={t('landing.views.code')} tools={<LanguageSwitch />}>
        <div className={styles.code}>
          <CodeView
            adapter={adapter}
            source={program}
            label={t('workbench.program')}
            highlight={program.highlight}
            maxHeight="9.5rem"
          />
        </div>
      </View>
      <View title={t('landing.views.words')}>
        <p role="status" className={styles.words}>
          {narrate(step).map((sentence) => (
            <span key={sentence}>{sentence} </span>
          ))}
        </p>
      </View>
    </div>
  );
}

interface ViewProps {
  readonly title: string;
  readonly tools?: ReactNode;
  readonly children: ReactNode;
}

function View({ title, tools, children }: ViewProps) {
  return (
    <section className={styles.view}>
      <div className={styles.bar}>
        <h3>{title}</h3>
        {tools}
      </div>
      {children}
    </section>
  );
}
