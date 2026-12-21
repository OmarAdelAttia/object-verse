import type { BankStep } from '@objectverse/simulation-engine';
import { LockOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/i18n/useLocale.ts';
import { notesIn } from './bankPicture.ts';
import styles from './CashBox.module.scss';
import { RequestSlip } from './RequestSlip.tsx';

/**
 * An open box. Every request goes straight in, and nothing asks whether it makes sense. The notes
 * inside are the money that really went in and out. A balance written on the box adds none.
 */
export function CashBox({ step }: { readonly step: BankStep }) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const request = step.command?.target === 'box' ? step.command : null;
  const change =
    request && request.type !== 'write'
      ? Math.sign(request.type === 'deposit' ? request.amount : -request.amount)
      : 0;

  return (
    <div className={styles.picture}>
      <div className={styles.request}>
        {request && (
          <>
            <RequestSlip command={request} />
            <span className={styles.unchecked}>{t('stage.unchecked')}</span>
          </>
        )}
      </div>
      <div className={styles.box} aria-hidden="true">
        <span className={styles.lid} />
        <span className={styles.notes}>
          {Array.from({ length: notesIn(step.state.box.history) }, (_, index) => (
            <i key={index} />
          ))}
        </span>
        {change !== 0 && <i className={styles.moving} data-way={change > 0 ? 'in' : 'out'} />}
        <span className={styles.front}>
          <LockOpen size="1.25rem" />
        </span>
      </div>
    </div>
  );
}
