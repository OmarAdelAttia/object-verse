import type { CurriculumModule, LessonOutline } from '@objectverse/educational-content';
import { useTranslation } from 'react-i18next';
import { useLoaderData } from 'react-router';
import { ButtonLink } from '@/components/Button.tsx';
import { hasStarted, stepsDone } from '@/domain/lessonSteps.ts';
import { usePageMeta } from '@/hooks/usePageMeta.ts';
import { useSavedProgress } from '@/hooks/useSavedProgress.ts';
import { formatList, useLocale } from '@/i18n/useLocale.ts';
import type { CurriculumData } from '@/services/content.ts';
import styles from './RoadmapPage.module.scss';

export function RoadmapPage() {
  const { t } = useTranslation();
  const { modules } = useLoaderData<CurriculumData>();
  usePageMeta(t('meta.pageTitle', { page: t('roadmap.title') }), t('meta.roadmapDescription'));

  return (
    <div className={styles.page}>
      <h1 tabIndex={-1}>{t('roadmap.title')}</h1>
      <p className={styles.lead}>{t('roadmap.lead')}</p>
      <ol className={styles.modules}>
        {modules.map((module, index) => (
          <Module key={module.id} module={module} number={index + 1} />
        ))}
      </ol>
    </div>
  );
}

interface ModuleProps {
  readonly module: CurriculumModule;
  readonly number: number;
}

function Module({ module, number }: ModuleProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { lessons, texts } = useLoaderData<CurriculumData>();
  const { id, level, requires } = module;
  const status = module.lessons.length > 0 ? 'available' : 'planned';
  const text = texts[id];
  const foundations = requires.flatMap((required) => texts[required]?.title ?? []);

  return (
    <li data-status={status}>
      <span className={styles.number}>{number}</span>
      <div className={styles.text}>
        <h2>{text?.title}</h2>
        <p>{text?.summary}</p>
        {foundations.length > 0 && (
          <p className={styles.note}>
            {t('roadmap.buildsOn', { modules: formatList(locale, foundations) })}
          </p>
        )}
        {lessons
          .filter(({ outline }) => module.lessons.includes(outline.id))
          .map(({ outline }) => (
            <OpenLesson key={outline.id} outline={outline} />
          ))}
      </div>
      <p className={styles.facts}>
        <b>{t(`roadmap.status.${status}`)}</b> <span>{t(`roadmap.level.${level}`)}</span>
      </p>
    </li>
  );
}

function OpenLesson({ outline }: { readonly outline: LessonOutline }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const isReturning = useSavedProgress(outline.id, (progress) => hasStarted(outline, progress));
  const done = useSavedProgress(outline.id, (progress) =>
    progress ? stepsDone(outline, progress).length : 0,
  );
  return (
    <div className={styles.open}>
      <ButtonLink to={`/${locale}/learn/${outline.id}`} variant="primary" size="small">
        {isReturning ? t('roadmap.continue') : t('roadmap.open')}
      </ButtonLink>
      {isReturning && <span>{t('lesson.progress', { done, total: outline.steps.length })}</span>}
    </div>
  );
}
