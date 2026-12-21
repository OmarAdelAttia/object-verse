import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/Button.tsx';
import { LOCALES, isLocale } from '@/i18n/locales.ts';
import styles from './PlannedLocaleNotice.module.scss';

/** Explains why somebody who opened `/fr/…` is reading English. */
export function PlannedLocaleNotice() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('requested');
  if (!isLocale(requested)) return null;

  const dismiss = () => {
    setSearchParams({}, { replace: true });
    // The button disappears, so the reader continues with the page below it.
    document.getElementById('main')?.focus({ preventScroll: true });
  };

  return (
    <div role="status" className={styles.notice}>
      <p>{t('shell.plannedLocale', { language: LOCALES[requested].name })}</p>
      <Button size="small" onClick={dismiss}>
        {t('shell.dismiss')}
      </Button>
    </div>
  );
}
