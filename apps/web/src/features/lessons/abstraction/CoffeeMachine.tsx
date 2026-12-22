import {
  HAS_PUBLIC_STEPS,
  MACHINE_STEPS,
  type CoffeeObject,
  type CoffeeStep,
} from '@objectverse/simulation-engine';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './CoffeeMachine.module.scss';
import { lampsOf, screenOf, stepCode, type Screen, type StepResult } from './coffeePicture.ts';
import { useHousing } from './housing.ts';
import { StepResultIcon } from './StepResultIcon.tsx';

interface CoffeeMachineProps {
  readonly object: CoffeeObject;
  readonly step: CoffeeStep;
}

/**
 * A coffee machine as its users see it: a screen, a housing and a spout. With a transparent housing,
 * a window in the same place shows the steps that its button runs, each with a lamp.
 */
export function CoffeeMachine({ object, step }: CoffeeMachineProps) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const isTransparent = useHousing((housing) => housing.isTransparent);
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const screen = screenOf(step, object);
  const lamps = lampsOf(step, object);

  return (
    <div className={styles.machine} data-screen={screen.kind}>
      <span className={styles.top} aria-hidden="true" />
      <ScreenText screen={screen} />

      {/* Both layers take the same place, so the machine keeps its size when the view changes. */}
      <div className={styles.housing}>
        <span className={styles.panel} data-away={isTransparent || undefined} aria-hidden="true" />
        <fieldset
          className={styles.inside}
          data-away={!isTransparent || undefined}
          {...(!isTransparent && { 'aria-hidden': true })}
        >
          <legend className={styles.insideLabel}>{t('stage.inside', { object })}</legend>
          <ol className={styles.lamps}>
            {MACHINE_STEPS[object].map((name, index) => (
              <StepLamp key={name} result={lamps?.[index]}>
                {isDeveloper ? (
                  <code dir="ltr">{stepCode(adapter, name, !HAS_PUBLIC_STEPS[object])}</code>
                ) : (
                  t(`steps.${name}`)
                )}
              </StepLamp>
            ))}
          </ol>
        </fieldset>
      </div>

      <div className={styles.spout} aria-hidden="true">
        {screen.kind === 'coffee' && (
          <>
            <span className={styles.stream} />
            <span className={styles.cup}>
              <i />
            </span>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * The result of the request. While the machine brews, the screen says so. A program that called a
 * step the machine does not have never started it, so the screen stays ready until the refusal.
 */
function ScreenText({ screen }: { readonly screen: Screen }) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const waiting = {
    coffee: 'brewing',
    'no-water': 'brewing',
    'no-such-step': 'ready',
    ready: null,
    filled: null,
  } as const satisfies Record<Screen['kind'], 'brewing' | 'ready' | null>;
  const wait = waiting[screen.kind];

  return (
    <p className={styles.screen} data-kind={screen.kind}>
      {wait && (
        <strong className={styles.wait} aria-hidden="true">
          {t(`stage.screen.${wait}`)}
        </strong>
      )}
      <strong className={styles.message}>
        {screen.kind === 'no-such-step'
          ? t('stage.screen.no-such-step', { step: screen.step })
          : t(`stage.screen.${screen.kind}`)}
      </strong>
    </p>
  );
}

interface StepLampProps {
  /** Missing while the machine was not asked to brew. */
  readonly result: StepResult | undefined;
  readonly children: ReactNode;
}

function StepLamp({ result, children }: StepLampProps) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  return (
    <li className={styles.step} data-result={result}>
      <span className={styles.lamp} aria-hidden="true">
        {result && <StepResultIcon result={result} size="0.875rem" />}
      </span>
      <span>
        {children}
        {result && <span className="visuallyHidden">: {t(`stage.result.${result}`)}</span>}
      </span>
    </li>
  );
}
