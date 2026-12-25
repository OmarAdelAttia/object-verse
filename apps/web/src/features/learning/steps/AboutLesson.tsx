import { useTranslation } from 'react-i18next';
import { RichText } from '@/components/RichText.tsx';
import type { LessonData } from '@/services/content.ts';
import styles from './Steps.module.scss';

export function AboutLesson({ lesson }: Pick<LessonData, 'lesson'>) {
  const { t } = useTranslation();
  const { content, translation } = lesson.review;
  return (
    <details className={styles.about}>
      <summary>
        {t('lesson.about')} · {t('lesson.minutes', { minutes: lesson.minutes })}
      </summary>
      <h2>{t('lesson.objectives')}</h2>
      <ul>
        {lesson.objectives.map((objective) => (
          <li key={objective}>
            <RichText>{objective}</RichText>
          </li>
        ))}
      </ul>
      <h2>{t('lesson.prerequisites')}</h2>
      <ul>
        {lesson.prerequisites.map((prerequisite) => (
          <li key={prerequisite}>
            <RichText>{prerequisite}</RichText>
          </li>
        ))}
      </ul>
      <p>
        {t(`lesson.review.${content}`)}{' '}
        {translation !== 'original' && t(`lesson.translation.${translation}`)}
      </p>
    </details>
  );
}
