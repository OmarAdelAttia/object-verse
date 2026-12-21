import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLoaderData } from 'react-router';
import { ButtonLink } from '@/components/Button.tsx';
import { usePageMeta } from '@/hooks/usePageMeta.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import type { CurriculumData } from '@/services/content.ts';
import { FourViews } from './FourViews.tsx';
import styles from './LandingPage.module.scss';
import { LessonButton } from './LessonButton.tsx';
import { TwoCarExperiment } from './TwoCarExperiment.tsx';

const PATH = ['predict', 'interact', 'observe', 'understand', 'code', 'apply'] as const;

export function LandingPage() {
  const { t } = useTranslation();
  const locale = useLocale();
  usePageMeta(t('meta.landingTitle'), t('meta.landingDescription'));

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1 tabIndex={-1}>
          <Sentences>{t('landing.title')}</Sentences>
        </h1>
        <p>{t('landing.lead')}</p>
      </header>
      <TwoCarExperiment />

      <section className={styles.section}>
        <h2>{t('landing.viewsTitle')}</h2>
        <p>{t('landing.viewsText')}</p>
        <FourViews />
      </section>

      <section className={styles.section}>
        <h2>{t('landing.pathTitle')}</h2>
        <ol className={styles.path}>
          {PATH.map((stage) => (
            <li key={stage}>
              <i aria-hidden="true" />
              <h3>{t(`landing.path.${stage}.title`)}</h3>
              <p>{t(`landing.path.${stage}.text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section}>
        <h2>{t('landing.curriculumTitle')}</h2>
        <p>{t('landing.curriculumText')}</p>
        <Curriculum />
        <div className={styles.actions}>
          <LessonButton />
          <ButtonLink to={`/${locale}/roadmap`}>{t('landing.seeRoadmap')}</ButtonLink>
        </div>
      </section>
    </div>
  );
}

/** Lets a headline break between its sentences before it breaks inside one of them. */
function Sentences({ children }: { readonly children: string }) {
  return children.split(/(?<=[.?؟])\s+/).map((sentence) => (
    <Fragment key={sentence}>
      <span className={styles.sentence}>{sentence}</span>{' '}
    </Fragment>
  ));
}

function Curriculum() {
  const locale = useLocale();
  const { modules, texts } = useLoaderData<CurriculumData>();
  return (
    <ol className={styles.curriculum}>
      {modules.map(({ id, lessons: [firstLesson] }, index) => (
        <li key={id} data-status={firstLesson ? 'available' : 'planned'}>
          <span>{index + 1}</span>
          {firstLesson ? (
            <Link to={`/${locale}/learn/${firstLesson}`}>{texts[id]?.title}</Link>
          ) : (
            texts[id]?.title
          )}
        </li>
      ))}
    </ol>
  );
}
