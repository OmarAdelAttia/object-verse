import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { Late } from '@/components/Late.tsx';
import { Logo } from '@/components/Logo.tsx';
import { DisplaySettings } from '@/features/settings/DisplaySettings.tsx';
import { useDocumentSettings } from '@/hooks/useDocumentSettings.ts';
import { AVAILABLE_LOCALES, LOCALES } from '@/i18n/locales.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './AppShell.module.scss';
import { PlannedLocaleNotice } from './PlannedLocaleNotice.tsx';

export function AppShell() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { pathname, hash } = useLocation();
  const update = usePreferences((state) => state.update);
  useDocumentSettings();

  useEffect(() => update({ locale }), [locale, update]);
  useFocusOnNavigation(pathname, hash);

  return (
    <>
      <a className={styles.skip} href="#main">
        {t('shell.skip')}
      </a>
      <header className={styles.header}>
        <Link to={`/${locale}`} className={styles.brand} aria-label={t('shell.home')}>
          <Logo />
          <span lang="en">ObjectVerse</span>
        </Link>
        <nav aria-label={t('shell.mainNav')} className={styles.nav}>
          <NavLink to={`/${locale}/roadmap`}>{t('shell.roadmap')}</NavLink>
          {/* Leads to the lesson that was open last, or to the first one. */}
          <NavLink to={`/${locale}/learn`}>{t('shell.lesson')}</NavLink>
        </nav>
        <nav aria-label={t('shell.language')} className={styles.languages}>
          {AVAILABLE_LOCALES.map((target) => (
            <Link
              key={target}
              to={pathname.replace(/^\/[^/]+/, `/${target}`)}
              lang={target}
              hrefLang={target}
              aria-current={target === locale ? 'true' : undefined}
              preventScrollReset
              data-foreign={target !== locale || undefined}
            >
              {LOCALES[target].name}
            </Link>
          ))}
        </nav>
        <DisplaySettings />
      </header>
      <PageProgress />
      <PlannedLocaleNotice />
      <main id="main" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <p>{t('shell.footer')}</p>
      </footer>
      <ScrollRestoration />
    </>
  );
}

/** Answers a click on a slow connection, where the page would seem to ignore the visitor. */
function PageProgress() {
  const { t } = useTranslation();
  const isLoading = useNavigation().state === 'loading';
  return (
    <div role="status">
      {isLoading && (
        <Late>
          <p className={styles.progress}>{t('shell.loading')}</p>
        </Late>
      )}
    </div>
  );
}

/**
 * A page change in a single-page app is silent. Moving the focus to the new heading, or to the part
 * that the link points to, tells screen reader users where they are, and keyboard users continue
 * from there.
 */
function useFocusOnNavigation(pathname: string, hash: string): void {
  // Switching the language shows the same page again, so it does not count as a new one.
  const page = pathname.replace(/^\/[^/]+/, '');
  const previousPage = useRef(page);
  useEffect(() => {
    if (previousPage.current === page) return;
    previousPage.current = page;
    const part = document.getElementById(hash.slice(1));
    const target = part ?? document.querySelector<HTMLElement>('#main h1');
    target?.focus({ preventScroll: true });
  }, [page, hash]);
}
