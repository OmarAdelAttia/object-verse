import type { BankCommand } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { Statement } from '@/features/code/CodeLine.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { requestCode, useAmountFormat } from './amounts.ts';
import styles from './RequestSlip.module.scss';

interface RequestSlipProps {
  readonly command: BankCommand;
  /** Marks a request that the object refused. */
  readonly isRefused?: boolean;
}

/** The request of the latest step, written on a slip. Developers read it as the code that ran. */
export function RequestSlip({ command, isRefused = false }: RequestSlipProps) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const { plain } = useAmountFormat();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();

  return (
    <p className={styles.slip} data-refused={isRefused || undefined}>
      {isDeveloper ? (
        <Statement adapter={adapter}>{requestCode(adapter, command)}</Statement>
      ) : (
        <bdi>{t('stage.request', { type: command.type, amount: plain(command.amount) })}</bdi>
      )}
    </p>
  );
}
