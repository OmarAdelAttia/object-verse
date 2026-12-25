import {
  VEHICLE_METHODS,
  VEHICLE_OBJECTS,
  type VehicleCommand,
  type VehicleObject,
} from '@objectverse/simulation-engine';
import { useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { requestCode } from './familyPicture.ts';
import styles from './VehicleControls.module.scss';
import { useVehicleSession } from './session.ts';

/**
 * One group of buttons for each object, in the order of the stage above. Every built object offers
 * the same four methods, also `load` where no class writes it, because the refusal is what the
 * experiment shows.
 */
export function VehicleControls() {
  return (
    <div className={styles.controls}>
      <div className={styles.objects}>
        {VEHICLE_OBJECTS.map((target) => (
          <Requests key={target} target={target} />
        ))}
      </div>
    </div>
  );
}

function Requests({ target }: { readonly target: VehicleObject }) {
  const { t } = useTranslation('inheritance', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const isBuilt = useVehicleSession((session) => session.timeline.current.state[target] !== null);
  const group = useRef<HTMLDivElement>(null);
  const name = useId();

  const run = (command: VehicleCommand) => {
    useVehicleSession.getState().run(command);
    // Building replaces the button with the methods. The focus moves from the button that is gone
    // to its group, so that it is not lost and the next Tab reaches the first method.
    if (command.type === 'build') group.current?.focus({ preventScroll: true });
  };
  const label = (command: VehicleCommand) =>
    isDeveloper ? (
      <InlineCode code={requestCode(adapter, command)} />
    ) : (
      t(`controls.${command.type}`)
    );

  return (
    <div ref={group} role="group" aria-labelledby={name} tabIndex={-1} className={styles.object}>
      <span id={name} className={styles.objectName}>
        {t(`objects.${target}`)}
      </span>
      {isBuilt ? (
        VEHICLE_METHODS.map((type) => (
          <Button key={type} size="small" onClick={() => run({ type, target })}>
            {label({ type, target })}
          </Button>
        ))
      ) : (
        <Button size="small" variant="primary" onClick={() => run({ type: 'build', target })}>
          {label({ type: 'build', target })}
        </Button>
      )}
    </div>
  );
}
