import type { LessonConcept } from '@objectverse/educational-content';
import { useTranslation } from 'react-i18next';
import { RichText } from '@/components/RichText.tsx';
import type { LessonData } from '@/services/content.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './Steps.module.scss';

export function ConceptsStep({
  lesson: { concepts, analogyLimits },
  references,
}: Pick<LessonData, 'lesson' | 'references'>) {
  const { t } = useTranslation();
  return (
    <>
      <div className={styles.concepts}>
        {concepts.map((concept) => (
          <Concept key={concept.id} concept={concept} />
        ))}
      </div>
      <section className={styles.section}>
        <h2>{t('concepts.limits')}</h2>
        <p>
          <RichText>{analogyLimits.intro}</RichText>
        </p>
        <ul className={styles.bullets}>
          {analogyLimits.points.map((limit) => (
            <li key={limit}>
              <RichText>{limit}</RichText>
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.section}>
        <h2>{t('concepts.sources')}</h2>
        <ul className={styles.bullets} lang="en" dir="ltr">
          {/* A source whose passage nobody has opened yet proves nothing, so it is not shown. */}
          {references
            .filter(({ check }) => check === 'confirmed')
            .map(({ id, organization, title, url }) => (
              <li key={id}>
                {organization}, <a href={url}>{title}</a>
              </li>
            ))}
        </ul>
      </section>
    </>
  );
}

function Concept({ concept }: { readonly concept: LessonConcept }) {
  const { t } = useTranslation();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const { id, term, englishTerm, simple, formal, here, mixUp } = concept;

  return (
    <article className={styles.concept} id={`concept-${id}`} tabIndex={-1}>
      <h2>
        {term}
        {term !== englishTerm && (
          <>
            {' '}
            <small lang="en" dir="ltr">
              {englishTerm}
            </small>
          </>
        )}
      </h2>
      <p>
        <RichText>{simple}</RichText>
      </p>
      <dl>
        {isDeveloper && (
          <div>
            <dt>{t('concepts.formal')}</dt>
            <dd>
              <RichText>{formal}</RichText>
            </dd>
          </div>
        )}
        <div>
          <dt>{t('concepts.here')}</dt>
          <dd>
            <RichText>{here}</RichText>
          </dd>
        </div>
        <div>
          <dt>{t('concepts.mixUp')}</dt>
          <dd>
            <RichText>{mixUp}</RichText>
          </dd>
        </div>
      </dl>
      {!isDeveloper && (
        <details>
          <summary>{t('concepts.formal')}</summary>
          <p>
            <RichText>{formal}</RichText>
          </p>
        </details>
      )}
    </article>
  );
}
