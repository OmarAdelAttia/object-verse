import {
  BULBS,
  SWITCH_START,
  isLit,
  runSwitch,
  switchStatement,
  type Bulb,
  type SwitchCommand,
  type SwitchState,
} from '@objectverse/simulation-engine';
import { Lightbulb, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import type { TransferPictureProps } from '@/features/learning/lessonContext.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import styles from './SwitchLab.module.scss';

interface Lab {
  readonly state: SwitchState;
  /** The latest command, whose statement stands beside the buttons. */
  readonly last: SwitchCommand | null;
}

const START: Lab = { state: SWITCH_START, last: null };

/**
 * The switch and the lamp of the transfer step. In the first part, learners exchange a filament
 * bulb for an LED bulb and find that the switch does not notice. In the second part they can also
 * screw in a smart bulb, which breaks the promise of the switch.
 */
export function SwitchLab({ part }: TransferPictureProps) {
  const bulbs = part === 'promise' ? BULBS : BULBS.filter((bulb) => bulb !== 'smart');
  return <Lamp bulbs={bulbs} />;
}

function Lamp({ bulbs }: { readonly bulbs: readonly Bulb[] }) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const [{ state, last }, setLab] = useState<Lab>(START);
  const run = (command: SwitchCommand) =>
    setLab((lab) => ({ state: runSwitch(lab.state, command), last: command }));

  return (
    <div className={styles.lab}>
      <div className={styles.scene}>
        <span className={styles.label}>{t('switch.label')}</span>
        <div className={styles.fixtures}>
          <button
            type="button"
            className={styles.switch}
            aria-pressed={state.isOn}
            onClick={() => run({ type: 'flip' })}
          >
            <span className={styles.rocker} aria-hidden="true">
              <i />
            </span>
            {t('switch.switch')}
          </button>
          <span className={styles.lamp} data-lit={isLit(state) || undefined} aria-hidden="true">
            <Lightbulb size="3rem" strokeWidth={1.5} />
            <span className={styles.bulbName}>{t(`switch.bulb.${state.bulb}`)}</span>
          </span>
        </div>
        <Sentence state={state} />
      </div>
      <div className={styles.caption}>
        <div role="group" aria-label={t('switch.bulbs')} className={styles.buttons}>
          {bulbs.map((bulb) => (
            <Button
              key={bulb}
              size="small"
              className={styles.bulb}
              aria-pressed={state.bulb === bulb}
              onClick={() => run({ type: 'screw-in', bulb })}
            >
              {t(`switch.bulb.${bulb}`)}
            </Button>
          ))}
        </div>
        {last && (
          <Statement adapter={adapter}>{adapter.write(switchStatement(last, state))}</Statement>
        )}
      </div>
    </div>
  );
}

function Sentence({ state }: { readonly state: SwitchState }) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const isBroken = state.isOn && !isLit(state);
  // The focus stays on the button that was pressed, so a screen reader announces the sentence.
  return (
    <p className={styles.sentence} data-broken={isBroken || undefined} role="status">
      {isBroken && <TriangleAlert size="1rem" aria-hidden="true" />}
      {!state.isOn
        ? t('switch.off')
        : isBroken
          ? t('switch.broken')
          : t('switch.lit', { bulb: state.bulb })}
    </p>
  );
}
