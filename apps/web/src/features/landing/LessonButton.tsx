import type { LessonOutline } from '@objectverse/educational-content';
import { useTranslation } from 'react-i18next';
import { useLoaderData } from 'react-router';
import { ButtonLink } from '@/components/Button.tsx';
import { hasStarted, lessonToOpen } from '@/domain/lessonSteps.ts';
import { useSavedProgress } from '@/hooks/useSavedProgress.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import type { CurriculumData } from '@/services/content.ts';
import { usePreferences } from '@/stores/preferences.ts';

/** Takes returning learners back to the lesson and the step where they stopped. */
export function LessonButton() {
  const { lessons } = useLoaderData<CurriculumData>();
  const lastLesson = usePreferences((state) => state.lastLesson);
  const outline = lessonToOpen(lessons, lastLesson);
  return outline && <LinkToLesson outline={outline} />;
}

function LinkToLesson({ outline }: { readonly outline: LessonOutline }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const isReturning = useSavedProgress(outline.id, (progress) => hasStarted(outline, progress));
  return (
    <ButtonLink to={`/${locale}/learn/${outline.id}`} variant="primary">
      {isReturning ? t('landing.continueLesson') : t('landing.startLesson')}
    </ButtonLink>
  );
}
