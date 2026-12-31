import { useTranslation } from 'react-i18next';
import { RichText } from '@/components/RichText.tsx';
import type { LessonData } from '@/services/content.ts';
import { AnswerChoices } from '../AnswerChoices.tsx';
import { LessonLanguageSwitch } from '../LessonLanguageSwitch.tsx';
import { ProgramView } from '../ProgramView.tsx';
import { useLesson, useSession } from '../lessonContext.ts';
import styles from './Steps.module.scss';

/**
 * The same idea on new ground. The rule appears once every part has an answer. A learner who starts
 * the lesson over finds the pictures as at first: a new round mounts them again, which forgets what
 * they keep for themselves, and the stores of the new example start over with the session.
 */
export function TransferStep({ lesson: { transfer } }: Pick<LessonData, 'lesson'>) {
  const { t } = useTranslation();
  const { session, TransferPicture } = useLesson();
  const { answerTransfer } = session.getState();
  const answers = useSession(({ progress }) => progress.transfer);
  const round = useSession(({ progress }) => progress.round);
  const isComplete = transfer.parts.every(({ id }) => answers[id]);

  return (
    <>
      {transfer.parts.map((part) => {
        const answer = answers[part.id] ?? null;
        return (
          <section key={part.id} className={styles.section}>
            <h2>
              <RichText>{part.title}</RichText>
            </h2>
            {part.intro && (
              <p>
                <RichText>{part.intro}</RichText>
              </p>
            )}
            <TransferPicture key={round} part={part.id} answer={answer} />
            <AnswerChoices
              question={part}
              selected={answer}
              onSelect={(option) => answerTransfer(part.id, option)}
              reveal={answer ? 'selected' : 'none'}
            />
          </section>
        );
      })}

      {isComplete && (
        <section className={styles.section}>
          <h2>{t('transfer.rule')}</h2>
          <p>
            <RichText>{transfer.rule}</RichText>
          </p>
          <h3>{t('transfer.inCode')}</h3>
          <LessonLanguageSwitch />
          <ProgramView id={transfer.program} label={t('transfer.inCode')} />
        </section>
      )}
    </>
  );
}
