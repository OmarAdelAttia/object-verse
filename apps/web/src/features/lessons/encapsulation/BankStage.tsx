import {
  BANK_OBJECTS,
  brokenRules,
  total,
  type BankObject,
  type BankStep,
} from '@objectverse/simulation-engine';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { UnchangedTag } from '@/features/visualizer/UnchangedTag.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { useAmountFormat } from './amounts.ts';
import styles from './BankStage.module.scss';
import { CLASS_NAMES } from './bankPicture.ts';
import { CashBox } from './CashBox.tsx';
import { CashMachine } from './CashMachine.tsx';
import { useBankSession } from './session.ts';

/** The changes that a list shows. Older ones are counted, so that a long list cannot grow the bay. */
const SHOWN_CHANGES = 4;

/**
 * Both objects side by side, holding the same kind of data. A request plays once and ends by
 * itself, so nothing here needs a pause button. Each step draws its bays anew, which starts its
 * movement from the beginning.
 */
export function BankStage() {
  const step = useBankSession((session) => session.timeline.current);
  const touched = step.outcome?.target ?? null;
  return (
    <div className={styles.stage}>
      {BANK_OBJECTS.map((object) => (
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
  readonly object: BankObject;
  readonly step: BankStep;
  /** The latest request went to the other object. */
  readonly isUnchanged: boolean;
}

function Bay({ object, step, isUnchanged }: BayProps) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const name = useId();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();

  return (
    <div role="group" aria-labelledby={name} className={styles.bay} data-object={object}>
      <div className={styles.plate}>
        <span id={name} className={styles.name}>
          {isDeveloper ? (
            <code dir="ltr">
              {adapter.syntax.typedName(adapter.identifier(object), CLASS_NAMES[object])}
            </code>
          ) : (
            t(`objects.${object}`)
          )}
        </span>
        {isUnchanged && <UnchangedTag />}
      </div>
      <div className={styles.picture}>
        {object === 'box' ? <CashBox step={step} /> : <CashMachine step={step} />}
      </div>
      <Ledger object={object} step={step} />
      <Rules object={object} step={step} />
    </div>
  );
}

interface PartProps {
  readonly object: BankObject;
  readonly step: BankStep;
}

/** The balance and the list of changes, as anybody who reads them sees them. */
function Ledger({ object, step: { state, command, outcome } }: PartProps) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const { plain, signed } = useAmountFormat();
  const { balance, history } = state[object];
  const accepted = outcome?.status === 'accepted' && outcome.target === object ? outcome : null;
  const isNewChange = accepted !== null && command?.type !== 'write';
  const [opening = 0, ...changes] = history;
  const shown = changes.slice(-SHOWN_CHANGES);
  const earlier = changes.length - shown.length;

  return (
    <div className={styles.ledger}>
      <p className={styles.balance}>
        <span>{t('stage.balance')}</span>
        <span className={styles.amount} data-negative={balance < 0 || undefined}>
          {accepted && accepted.from !== accepted.to && (
            <span className={styles.before} aria-hidden="true">
              <bdi>{plain(accepted.from)}</bdi>
            </span>
          )}
          <bdi className={styles.after}>{plain(balance)}</bdi>
        </span>
      </p>
      <div className={styles.history}>
        <span>{t('stage.history')}</span>
        <ol>
          <li>
            {earlier > 0
              ? t('stage.earlier', { count: earlier + 1, shown: plain(earlier + 1) })
              : t('stage.opening', { amount: plain(opening) })}
          </li>
          {shown.map((change, index) => (
            <li
              // A list only grows at its end, so a position names one change for good.
              key={earlier + index}
              data-new={(isNewChange && index === shown.length - 1) || undefined}
            >
              <bdi>{signed(change)}</bdi>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Whether the object still keeps the rules of the lesson, and which ones it breaks. */
function Rules({ object, step }: PartProps) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const { plain } = useAmountFormat();
  const ledger = step.state[object];
  const broken = brokenRules(ledger);
  const isNew = step.outcome?.target === object;

  if (broken.length === 0) {
    return (
      <p className={styles.rules} data-kept="true">
        <CircleCheck size="1rem" aria-hidden="true" />
        {t('stage.kept')}
      </p>
    );
  }
  return (
    <ul className={styles.rules} data-kept="false" data-new={isNew || undefined}>
      {broken.map((rule) => (
        <li key={rule}>
          <TriangleAlert size="1rem" aria-hidden="true" />
          {rule === 'below-zero'
            ? t('stage.broken.below-zero')
            : t('stage.broken.history', { total: plain(total(ledger.history)) })}
        </li>
      ))}
    </ul>
  );
}
