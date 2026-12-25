import {
  BANK_OBJECTS,
  BANK_OPERATIONS,
  BANK_RULES,
  type BankObject,
  type BankOperation,
} from '@objectverse/simulation-engine';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { parseAmount, requestCode, useAmountFormat } from './amounts.ts';
import styles from './BankControls.module.scss';
import { useBankSession } from './session.ts';

/** Ordinary amounts, one that is too large for one withdrawal, and two that make no sense. */
const QUICK_AMOUNTS = [50, 150, 600, 1000, 0, -50] as const;

const FIRST_AMOUNT = QUICK_AMOUNTS[0];

/**
 * One amount and the same three requests for both objects. Every button stays enabled, even for a
 * request that will be refused: the refusal and its reason are what the lesson teaches. An amount
 * that cannot be read is the only thing refused here, with a message beside the field.
 */
export function BankControls() {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const { plain } = useAmountFormat();
  const [text, setText] = useState(String(FIRST_AMOUNT));
  const [hasTried, setHasTried] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const errorId = useId();
  const amount = parseAmount(text);
  const isInvalid = hasTried && amount === null;

  const request = (type: BankOperation, target: BankObject) => {
    if (amount === null) {
      setHasTried(true);
      field.current?.focus();
      return;
    }
    useBankSession.getState().run({ type, target, amount });
  };

  return (
    <div className={styles.controls}>
      <div className={styles.amountRow}>
        <div className={styles.field}>
          <label htmlFor={fieldId}>{t('controls.amount')}</label>
          <input
            ref={field}
            id={fieldId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            dir="ltr"
            value={text}
            onChange={(event) => setText(event.target.value)}
            {...(isInvalid && { 'aria-invalid': true, 'aria-describedby': errorId })}
          />
        </div>
        <div role="group" aria-label={t('controls.amounts')} className={styles.quick}>
          {QUICK_AMOUNTS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={amount === value}
              onClick={() => setText(String(value))}
            >
              <bdi>{plain(value)}</bdi>
            </button>
          ))}
        </div>
        {isInvalid && (
          <p id={errorId} className={styles.error}>
            {t('controls.invalid', {
              min: plain(-BANK_RULES.largestAmount),
              max: plain(BANK_RULES.largestAmount),
            })}
          </p>
        )}
      </div>

      <div className={styles.objects}>
        {BANK_OBJECTS.map((target) => (
          <Requests key={target} target={target} amount={amount} onRequest={request} />
        ))}
      </div>
    </div>
  );
}

interface RequestsProps {
  readonly target: BankObject;
  readonly amount: number | null;
  readonly onRequest: (type: BankOperation, target: BankObject) => void;
}

function Requests({ target, amount, onRequest }: RequestsProps) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const name = useId();

  return (
    <div role="group" aria-labelledby={name} className={styles.object}>
      <span id={name} className={styles.objectName}>
        {t(`objects.${target}`)}
      </span>
      {BANK_OPERATIONS.map((type) => (
        <Button key={type} size="small" onClick={() => onRequest(type, target)}>
          {isDeveloper ? (
            <InlineCode code={requestCode(adapter, { type, target, amount })} />
          ) : (
            t(`controls.${type}`)
          )}
        </Button>
      ))}
    </div>
  );
}
