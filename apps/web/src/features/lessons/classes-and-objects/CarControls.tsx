import {
  PAINT_COLORS,
  carLetter,
  type CarOperation,
  type CarSnapshot,
} from '@objectverse/simulation-engine';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { PAINT_HEX } from '@/features/cars/paint.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './CarControls.module.scss';
import { selectedCar, useCarSession } from './session.ts';

const OPERATIONS: readonly CarOperation[] = [
  'start',
  'accelerate',
  'brake',
  'switch-off',
  'refuel',
];

/**
 * Buttons stay enabled even when an action will be refused. The refusal and its reason are part of
 * what the lesson teaches, and a disabled button could not explain itself.
 */
export function CarControls() {
  const { t } = useTranslation();
  const car = useCarSession(selectedCar);
  const controls = useRef<HTMLDivElement>(null);

  // After a removal the controls belong to another car or are gone. The focus moves from "Remove"
  // to the group, so that it is not lost and a second press does not remove the next car.
  const keepReader = () => controls.current?.focus({ preventScroll: true });

  return (
    <div
      ref={controls}
      tabIndex={-1}
      className={car ? styles.controls : styles.empty}
      {...(car && {
        role: 'group',
        'aria-label': t('workbench.controls', { car: carLetter(car.serial) }),
      })}
    >
      {car ? <Actions car={car} onRemoved={keepReader} /> : t('workbench.noCar')}
    </div>
  );
}

interface ActionsProps {
  readonly car: CarSnapshot;
  readonly onRemoved: () => void;
}

function Actions({ car, onRemoved }: ActionsProps) {
  const { t } = useTranslation();
  const { run } = useCarSession.getState();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();

  const remove = () => {
    run({ type: 'remove', carId: car.id });
    onRemoved();
  };

  return (
    <>
      {OPERATIONS.map((operation) => (
        <Button
          key={operation}
          size="small"
          onClick={() => run({ type: operation, carId: car.id })}
        >
          {isDeveloper ? (
            <InlineCode code={`${adapter.identifier(operation)}()`} />
          ) : (
            t(`actions.${operation}`)
          )}
        </Button>
      ))}
      <div role="group" aria-label={t('actions.paint')} className={styles.paints}>
        {PAINT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            className={styles.paint}
            style={{ backgroundColor: PAINT_HEX[color] }}
            aria-label={t('actions.paintWith', { color })}
            aria-pressed={car.color === color}
            onClick={() => run({ type: 'repaint', carId: car.id, color })}
          />
        ))}
      </div>
      <Button size="small" variant="quiet" onClick={remove}>
        {t('actions.remove')}
      </Button>
    </>
  );
}
