import {
  METER_START,
  keepsMeterRule,
  meterStatement,
  runMeter,
  type MeterCommand,
  type MeterState,
} from '@objectverse/simulation-engine';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import type { TransferPictureProps } from '@/features/learning/lessonContext.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { useAmountFormat } from './amounts.ts';
import styles from './MeterLab.module.scss';

const BUTTONS: readonly MeterCommand[] = [
  { type: 'top-up', amount: 10 },
  { type: 'use', amount: 5 },
  { type: 'set-credit', amount: 100 },
];

/** The answers to the repair question. Each one changes the meter as it says. */
const REPAIRS = ['remove', 'positive', 'private-name', 'read'] as const;
type Repair = (typeof REPAIRS)[number];

const isRepair = (answer: string | null): answer is Repair =>
  REPAIRS.some((repair) => repair === answer);

/**
 * The prepaid meter of the transfer step. Learners first find the operation that breaks its rule.
 * After they answer how to repair it, the meter works with their change, so they can try to break
 * the rule again. Only removing "set credit" holds up.
 */
export function MeterLab({ part, answer }: TransferPictureProps) {
  const repair = part === 'repair' && isRepair(answer) ? answer : null;
  // A changed meter is a new meter, so it starts again with its first values.
  return <Meter key={repair ?? 'as-built'} repair={repair} />;
}

function Meter({ repair }: { readonly repair: Repair | null }) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const { plain } = useAmountFormat();
  const adapter = useLanguageAdapter();
  const [commands, setCommands] = useState<readonly MeterCommand[]>([]);
  const state = commands.reduce(runMeter, METER_START);
  const last = commands.at(-1);
  const buttons =
    repair === 'remove' ? BUTTONS.filter(({ type }) => type !== 'set-credit') : BUTTONS;

  return (
    <div className={styles.lab}>
      <div className={styles.meter}>
        <span className={styles.label}>{t('meter.label')}</span>
        <dl className={styles.readings}>
          {(['credit', 'paid', 'used'] as const).map((reading) => (
            <div key={reading}>
              <dt>{t(`meter.${reading}`)}</dt>
              <dd key={state[reading]}>
                <bdi>{plain(state[reading])}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        <Rule state={state} />
        {repair && <p className={styles.repair}>{t(`meter.changed.${repair}`)}</p>}
      </div>
      <div className={styles.caption}>
        <div role="group" aria-label={t('meter.operations')} className={styles.buttons}>
          {buttons.map((command) => (
            <Button
              key={command.type}
              size="small"
              onClick={() => setCommands([...commands, command])}
            >
              {t(`meter.${command.type}`, { amount: plain(command.amount) })}
            </Button>
          ))}
          <Button size="small" variant="quiet" onClick={() => setCommands([])}>
            {t('meter.again')}
          </Button>
        </div>
        {last && <Statement adapter={adapter}>{adapter.write(meterStatement(last))}</Statement>}
      </div>
    </div>
  );
}

function Rule({ state }: { readonly state: MeterState }) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const { plain } = useAmountFormat();
  const holds = keepsMeterRule(state);
  const values = { credit: plain(state.credit), paid: plain(state.paid), used: plain(state.used) };
  // The focus stays on the button that was pressed, so a screen reader announces the rule.
  return (
    <p className={styles.rule} data-holds={holds} role="status">
      {holds ? (
        <CircleCheck size="1rem" aria-hidden="true" />
      ) : (
        <TriangleAlert size="1rem" aria-hidden="true" />
      )}
      {holds ? t('meter.holds', values) : t('meter.broken', values)}
    </p>
  );
}
