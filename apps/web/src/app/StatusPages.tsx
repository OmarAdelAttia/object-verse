import { useTranslation } from 'react-i18next';
import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Button, ButtonLink } from '@/components/Button.tsx';
import { usePageMeta } from '@/hooks/usePageMeta.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import styles from './StatusPages.module.scss';

export function NotFoundPage() {
  const { t } = useTranslation();
  const locale = useLocale();
  const title = t('errors.notFoundTitle');
  usePageMeta(t('meta.pageTitle', { page: title }), t('meta.notFoundDescription'));
  return (
    <section className={styles.page}>
      <h1 tabIndex={-1}>{title}</h1>
      <p>{t('errors.notFoundText')}</p>
      <ButtonLink to={`/${locale}`} variant="primary">
        {t('errors.home')}
      </ButtonLink>
    </section>
  );
}

/** Shown inside the page frame when a page fails, so navigation keeps working. */
export function RouteErrorPage() {
  const error = useRouteError();
  const { t } = useTranslation();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;
  return (
    <section className={styles.page} role="alert">
      <h1>{t('errors.unexpectedTitle')}</h1>
      <p>{t('errors.unexpectedText')}</p>
      <Button variant="primary" onClick={() => window.location.reload()}>
        {t('errors.reload')}
      </Button>
    </section>
  );
}

/** The last resort. It cannot rely on a dictionary, because loading one may be what failed. */
export function FatalErrorPage() {
  return (
    <main className={styles.page} role="alert">
      <h1>Something went wrong</h1>
      <p>The page could not be loaded. Check your connection and try again.</p>
      <p lang="ar" dir="rtl">
        تعذّر تحميل الصفحة. تحقّق من اتصالك بالإنترنت ثم حاول من جديد.
      </p>
      <Button variant="primary" onClick={() => window.location.reload()}>
        Reload / <span lang="ar">إعادة التحميل</span>
      </Button>
    </main>
  );
}

/** Renders nothing, so that the logo in index.html stays until the first page is ready. */
export const LoadingPage = () => null;
