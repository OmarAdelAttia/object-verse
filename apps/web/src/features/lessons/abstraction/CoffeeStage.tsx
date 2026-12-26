import {
  COFFEE_CLASSES,
  COFFEE_OBJECTS,
  COFFEE_RULES,
  HAS_PUBLIC_STEPS,
  MACHINE_STEPS,
  type CoffeeObject,
  type CoffeeStep,
} from '@objectverse/simulation-engine';
import { Lock, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { UnchangedTag } from '@/features/visualizer/UnchangedTag.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { CoffeeMachine } from './CoffeeMachine.tsx';
import styles from './CoffeeStage.module.scss';
import { keysOf, missingStepOf, stepCode, type StepResult } from './coffeePicture.ts';
import { useCoffeeSession } from './session.ts';
import { StepResultIcon } from './StepResultIcon.tsx';

/**
 * Both machines side by side, with fronts that look alike. A request plays once and ends by
 * itself, so nothing here needs a pause button. Each step draws its bays anew, which starts its
 * movement from the beginning.
 */
export function CoffeeStage() {
  const step = useCoffeeSession((session) => session.timeline.current);
  const touched = step.outcome?.target ?? null;
  return (
    <div className={styles.stage}>
      {COFFEE_OBJECTS.map((object) => (
        <Bay
          key={`${object}-${step.index}`}
          object={object}
          step={step}
          isUnchanged={touched !== null && touched !== object}
        />
      ))}
    </div>
  );
}

interface BayProps {
  readonly object: CoffeeObject;
  readonly step: CoffeeStep;
  /** The latest request went to the other machine. */
  readonly isUnchanged: boolean;
}

function Bay({ object, step, isUnchanged }: BayProps) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const name = useId();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();

  return (
    <div role="group" aria-labelledby={name} className={styles.bay} data-object={object}>
      <div className={styles.plate}>
        <span id={name} className={styles.name}>
          {isDeveloper ? (
            <code dir="ltr">
              {adapter.syntax.typedName(adapter.identifier(object), COFFEE_CLASSES[object])}
            </code>
          ) : (
            t(`objects.${object}`)
          )}
        </span>
        {isUnchanged && <UnchangedTag />}
      </div>
      <div className={styles.picture}>
        <CoffeeMachine object={object} step={step} />
      </div>
      <WaterGauge object={object} step={step} />
      <StepsPlate object={object} step={step} />
    </div>
  );
}

interface PartProps {
  readonly object: CoffeeObject;
  readonly step: CoffeeStep;
}

/** One mark for each cup in a full tank, and the same in words. */
function WaterGauge({ object, step: { state, outcome } }: PartProps) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const number = useNumberFormat();
  const { water } = state[object];
  const change =
    outcome?.status === 'accepted' && outcome.target === object && outcome.from !== outcome.to
      ? outcome
      : null;
  const words = (cups: number) => t('stage.water', { count: cups, shown: number(cups) });
  const isChanging = (mark: number) =>
    change !== null &&
    mark >= Math.min(change.from, change.to) &&
    mark < Math.max(change.from, change.to);

  return (
    <p className={styles.gauge} data-way={change && (change.to > change.from ? 'up' : 'down')}>
      <span className={styles.marks} aria-hidden="true">
        {Array.from({ length: COFFEE_RULES.tank }, (_, mark) => (
          <i
            key={mark}
            data-full={mark < water || undefined}
            data-changing={isChanging(mark) || undefined}
          />
        ))}
      </span>
      <span className={styles.water}>
        {change && (
          <span className={styles.before} aria-hidden="true">
            {words(change.from)}
          </span>
        )}
        <span className={styles.after}>{words(water)}</span>
      </span>
    </p>
  );
}

/**
 * The plate below a machine. The bean machine shows its steps as keys that anybody can press. The
 * capsule machine shows a lock, and the key that a program asked for in vain.
 */
function StepsPlate({ object, step }: PartProps) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const label = useId();

  if (HAS_PUBLIC_STEPS[object]) {
    const keys = keysOf(step, object);
    return (
      <div className={styles.steps}>
        <span id={label} className={styles.stepsLabel}>
          {t('stage.publicSteps')}
        </span>
        <ol aria-labelledby={label} className={styles.keys}>
          {MACHINE_STEPS[object].map((name, index) => (
            <StepKey key={name} result={keys?.[index]}>
              {isDeveloper ? (
                <code dir="ltr">{stepCode(adapter, name, false)}</code>
              ) : (
                t(`steps.${name}`)
              )}
            </StepKey>
          ))}
        </ol>
      </div>
    );
  }

  const missing = missingStepOf(step, object);
  return (
    <div className={styles.steps}>
      <p className={styles.lock}>
        <Lock size="1rem" aria-hidden="true" />
        {t('stage.privateSteps')}
      </p>
      {missing && (
        <p className={styles.missing}>
          <X size="0.875rem" strokeWidth={3} aria-hidden="true" />
          <span className={styles.crossed}>
            {isDeveloper ? (
              <code dir="ltr">{stepCode(adapter, missing, false)}</code>
            ) : (
              t(`steps.${missing}`)
            )}
          </span>
          <span className="visuallyHidden">: {t('stage.missing')}</span>
        </p>
      )}
    </div>
  );
}

interface StepKeyProps {
  /** Missing while no program called the steps. */
  readonly result: StepResult | undefined;
  readonly children: ReactNode;
}

function StepKey({ result, children }: StepKeyProps) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  return (
    <li className={styles.key} data-result={result}>
      {result && <StepResultIcon result={result} size="0.75rem" />}
      <span>
        {children}
        {result && <span className="visuallyHidden">: {t(`stage.result.${result}`)}</span>}
      </span>
    </li>
  );
}
