import { BANK_RULES, type BankStep } from '@objectverse/simulation-engine';
import { Check, Lock, Minus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { useAmountFormat } from './amounts.ts';
import { CHECKS, checksOf, screenOf, type CheckResult, type Screen } from './bankPicture.ts';
import styles from './CashMachine.module.scss';
import { RequestSlip } from './RequestSlip.tsx';

const ICONS = { pass: Check, fail: X, skip: Minus } as const;

/**
 * A cash machine with a window into it. Whoever uses it only sees the screen and the slot. The
 * window shows what they cannot reach: the checks every request passes, and the lock on the
 * balance.
 */
export function CashMachine({ step }: { readonly step: BankStep }) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const { plain } = useAmountFormat();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const request = step.command?.target === 'account' ? step.command : null;
  const checks = checksOf(step);
  const screen = screenOf(step);
  const limit = plain(BANK_RULES.withdrawalLimit);

  return (
    <div className={styles.machine} data-screen={screen.kind}>
      <span className={styles.sign} aria-hidden="true" />
      <ScreenText screen={screen} />

      {/* A legend sits on the border and pushes the content down when it needs two lines. */}
      <fieldset className={styles.inside}>
        <legend className={styles.insideLabel}>{t('stage.inside')}</legend>
        <div className={styles.request}>
          {request && <RequestSlip command={request} isRefused={screen.kind === 'refused'} />}
        </div>
        <ol className={styles.checks}>
          {CHECKS.map((check, index) => (
            <CheckLamp key={check} result={checks?.[index]}>
              {t(`stage.check.${check}`, { limit })}
            </CheckLamp>
          ))}
        </ol>
        <p className={styles.lock} data-tried={request?.type === 'write' || undefined}>
          <Lock size="1rem" aria-hidden="true" />
          {isDeveloper ? (
            <span>
              <code dir="ltr">{adapter.identifier('balance')}</code>{' '}
              {t('stage.lockedCode', { language: adapter.id })}
            </span>
          ) : (
            <span>{t('stage.locked')}</span>
          )}
        </p>
      </fieldset>

      <div className={styles.slot} aria-hidden="true">
        {(screen.kind === 'deposit' || screen.kind === 'withdraw') && (
          <span className={styles.cash} data-way={screen.kind === 'deposit' ? 'in' : 'out'}>
            <i />
            <i />
            <i />
          </span>
        )}
      </div>
    </div>
  );
}

/** The result of the request, after "Checking…" while the checks run. */
function ScreenText({ screen }: { readonly screen: Screen }) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const { plain } = useAmountFormat();
  return (
    <p className={styles.screen} data-kind={screen.kind}>
      {screen.kind !== 'ready' && (
        <strong className={styles.checking} aria-hidden="true">
          {t('stage.screen.checking')}
        </strong>
      )}
      <span className={styles.message}>
        {screen.kind === 'ready' && <strong>{t('stage.screen.ready')}</strong>}
        {(screen.kind === 'deposit' || screen.kind === 'withdraw') && (
          <strong>{t(`stage.screen.${screen.kind}`, { amount: plain(screen.amount) })}</strong>
        )}
        {screen.kind === 'refused' && (
          <>
            <strong>{t('stage.screen.refused')}</strong>
            <span>
              {t(`stage.reason.${screen.reason}`, { limit: plain(BANK_RULES.withdrawalLimit) })}
            </span>
          </>
        )}
      </span>
    </p>
  );
}

interface CheckLampProps {
  /** Missing while no request has been made. */
  readonly result: CheckResult | undefined;
  readonly children: string;
}

function CheckLamp({ result, children }: CheckLampProps) {
  const { t } = useTranslation('encapsulation', { lng: useLocale() });
  const Icon = result ? ICONS[result] : null;
  return (
    <li className={styles.check} data-result={result}>
      <span className={styles.lamp} aria-hidden="true">
        {Icon && <Icon size="0.875rem" strokeWidth={3} />}
      </span>
      <span>
        {children}
        {result && <span className="visuallyHidden">: {t(`stage.result.${result}`)}</span>}
      </span>
    </li>
  );
}
