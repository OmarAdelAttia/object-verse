import type { AnswerableQuestion } from '@objectverse/educational-content';
import { Check, X } from 'lucide-react';
import { useId, type ReactNode, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { RichText } from '@/components/RichText.tsx';
import styles from './AnswerChoices.module.scss';

interface AnswerChoicesProps {
  readonly question: Pick<AnswerableQuestion, 'question' | 'options' | 'correct'>;
  readonly selected: string | null;
  readonly onSelect: (option: string) => void;
  /**
   * - `none`: before the learner has committed to an answer.
   * - `selected`: explains the chosen answer. Choosing another explains that one.
   * - `all`: explains every answer and ends the question.
   */
  readonly reveal: 'none' | 'selected' | 'all';
  /** Shown between the question and its answers, for example a program. */
  readonly children?: ReactNode;
  readonly number?: string;
  /** Lets the page move the focus to the question. */
  readonly ref?: Ref<HTMLFieldSetElement> | undefined;
}

export function AnswerChoices({
  question: { question, options, correct },
  selected,
  onSelect,
  reveal,
  children,
  number,
  ref,
}: AnswerChoicesProps) {
  const { t } = useTranslation();
  const id = useId();
  const explained = reveal === 'selected' && options.find((option) => option.id === selected);

  return (
    <fieldset ref={ref} tabIndex={ref ? -1 : undefined} className={styles.question}>
      <legend>
        {number && <small>{number}</small>}
        <RichText>{question}</RichText>
      </legend>
      {reveal === 'all' && selected === null && (
        <p className={styles.unanswered}>{t('quiz.notAnswered')}</p>
      )}
      {children}
      <div className={styles.options}>
        {options.map((option) => {
          const isSelected = option.id === selected;
          const isRevealed = reveal === 'all' || (reveal === 'selected' && isSelected);
          const isCorrect = option.id === correct;
          const feedbackId = `${id}-${option.id}`;
          return (
            <div
              key={option.id}
              className={styles.option}
              data-selected={isSelected}
              data-verdict={isRevealed ? (isCorrect ? 'correct' : 'incorrect') : undefined}
            >
              <label>
                <input
                  type="radio"
                  name={id}
                  checked={isSelected}
                  disabled={reveal === 'all'}
                  onChange={() => onSelect(option.id)}
                  aria-describedby={isRevealed ? feedbackId : undefined}
                />
                <span>
                  <RichText>{option.label}</RichText>
                </span>{' '}
                {isRevealed && <Verdict isCorrect={isCorrect} isSelected={isSelected} />}
              </label>
              {isRevealed && (
                <p id={feedbackId} className={styles.feedback}>
                  <RichText>{option.feedback}</RichText>
                </p>
              )}
            </div>
          );
        })}
      </div>
      <p role="status" className="visuallyHidden">
        {explained && <RichText>{explained.feedback}</RichText>}
      </p>
    </fieldset>
  );
}

function Verdict({ isCorrect, isSelected }: { isCorrect: boolean; isSelected: boolean }) {
  const { t } = useTranslation();
  if (!isCorrect && !isSelected) return null;
  return (
    <span className={styles.verdict}>
      {isCorrect ? (
        <Check size="1rem" strokeWidth={3} aria-hidden="true" />
      ) : (
        <X size="1rem" strokeWidth={3} aria-hidden="true" />
      )}
      {isCorrect ? t('quiz.correctAnswer') : t('quiz.yourAnswer')}
    </span>
  );
}
