import { gradeQuiz, type Lesson } from '@objectverse/educational-content';
import { useState, type Ref, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/Button.tsx';
import { RichText } from '@/components/RichText.tsx';
import { useContinueOnChange } from '@/hooks/useContinueAt.ts';
import { formatList, useLocale } from '@/i18n/useLocale.ts';
import type { LessonData } from '@/services/content.ts';
import { AnswerChoices } from '../AnswerChoices.tsx';
import { LessonLanguageSwitch } from '../LessonLanguageSwitch.tsx';
import { ProgramView } from '../ProgramView.tsx';
import { useLesson, useSession } from '../lessonContext.ts';
import styles from './QuizStep.module.scss';
import shared from './Steps.module.scss';

export function QuizStep({ lesson, steps }: Pick<LessonData, 'lesson' | 'steps'>) {
  const { t } = useTranslation();
  const locale = useLocale();
  const answers = useSession(({ progress }) => progress.quizAnswers);
  const isSubmitted = useSession(({ progress }) => progress.quizSubmitted);
  const { answerQuiz, submitQuiz } = useLesson().session.getState();
  const [isAskingToFinish, setIsAskingToFinish] = useState(false);
  const { unanswered } = gradeQuiz(lesson.quiz, answers);
  const isAsking = isAskingToFinish && unanswered.length > 0;
  const reader = useContinueOnChange(isSubmitted);

  const onSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const hasToAsk = unanswered.length > 0 && !isAskingToFinish;
    setIsAskingToFinish(hasToAsk);
    if (!hasToAsk) submitQuiz();
  };

  return (
    <>
      {isSubmitted && <QuizResults lesson={lesson} steps={steps} headingRef={reader} />}
      <form onSubmit={onSubmit} className={styles.quiz}>
        {lesson.quiz.map((question, index) => (
          <AnswerChoices
            key={question.id}
            ref={index === 0 && !isSubmitted ? reader : undefined}
            number={t('quiz.question', { number: index + 1, total: lesson.quiz.length })}
            question={question}
            selected={answers[question.id] ?? null}
            onSelect={(option) => answerQuiz(question.id, option)}
            reveal={isSubmitted ? 'all' : 'none'}
          >
            {question.program && (
              <div className={styles.program}>
                <LessonLanguageSwitch />
                <ProgramView
                  id={question.program}
                  label={t('quiz.program', { number: index + 1 })}
                  showOutput={isSubmitted}
                />
              </div>
            )}
          </AnswerChoices>
        ))}
        {!isSubmitted && (
          <div className={styles.submit}>
            {isAsking && (
              <p role="alert">
                {t('quiz.missing', {
                  count: unanswered.length,
                  numbers: formatList(locale, positionsOf(unanswered, lesson)),
                })}
              </p>
            )}
            <Button type="submit" variant="primary">
              {isAsking ? t('quiz.checkAnyway') : t('quiz.submit')}
            </Button>
          </div>
        )}
      </form>
      {isSubmitted && <AfterQuiz lesson={lesson} />}
    </>
  );
}

const positionsOf = (questions: readonly string[], { quiz }: Lesson): readonly string[] =>
  quiz.flatMap(({ id }, index) => (questions.includes(id) ? [String(index + 1)] : []));

interface QuizResultsProps extends Pick<LessonData, 'lesson' | 'steps'> {
  readonly headingRef: Ref<HTMLHeadingElement>;
}

function QuizResults({ lesson, steps, headingRef }: QuizResultsProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const answers = useSession(({ progress }) => progress.quizAnswers);
  const { retryQuiz } = useLesson().session.getState();
  const { correct, total, conceptsToReview } = gradeQuiz(lesson.quiz, answers);
  const conceptsStep = steps.find(({ outline }) => outline.kind === 'concepts')?.outline.id ?? '';

  return (
    <section className={shared.result}>
      <h2 ref={headingRef} tabIndex={-1}>
        {t('quiz.result', { correct, total })}
      </h2>
      {conceptsToReview.length === 0 ? (
        <p>
          <RichText>{lesson.praise}</RichText>
        </p>
      ) : (
        <p>
          {t('quiz.review')}{' '}
          {lesson.concepts
            .filter(({ id }) => conceptsToReview.includes(id))
            .map(({ id, term }, index) => (
              <span key={id}>
                {index > 0 && ' · '}
                <Link to={`/${locale}/learn/${lesson.id}/${conceptsStep}#concept-${id}`}>
                  {term}
                </Link>
              </span>
            ))}
        </p>
      )}
      <Button onClick={retryQuiz}>{t('quiz.retry')}</Button>
    </section>
  );
}

function AfterQuiz({ lesson }: Pick<LessonData, 'lesson'>) {
  const { t } = useTranslation();
  return (
    <>
      <section className={shared.section}>
        <h2>{t('quiz.recap')}</h2>
        <ul className={shared.bullets}>
          {lesson.recap.map((point) => (
            <li key={point}>
              <RichText>{point}</RichText>
            </li>
          ))}
        </ul>
      </section>
      <section className={shared.section}>
        <h2>{t('quiz.interview')}</h2>
        <p>{t('quiz.interviewIntro')}</p>
        <div>
          {lesson.interview.map(({ question, answer }) => (
            <details key={question} className={shared.about}>
              <summary>
                <RichText>{question}</RichText>
              </summary>
              <p>
                <RichText>{answer}</RichText>
              </p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
