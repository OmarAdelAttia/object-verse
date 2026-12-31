import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RichText } from '@/components/RichText.tsx';
import { CodeArrival } from '@/features/code/CodeArrival.tsx';
import { CodeView } from '@/features/code/CodeView.tsx';
import { classFileWith } from '@/features/code/createCodeExamples.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import type { LessonData } from '@/services/content.ts';
import { ProgramView } from '../ProgramView.tsx';
import { useLessonCode, useRecording, type RecordedStep } from '../lessonContext.ts';
import styles from './Steps.module.scss';

const TRADE_OFFS = ['gains', 'costs', 'use', 'avoid'] as const;

export function CodeStep({ lesson: { code, whenToUse } }: Pick<LessonData, 'lesson'>) {
  const { t } = useTranslation();
  const { example, pitfall } = code;
  return (
    <>
      <ClassParts parts={code.parts} />

      <section className={styles.section}>
        <h2>{t('code.real')}</h2>
        <p>
          <RichText>{example.intro}</RichText>
        </p>
        <ProgramView id={example.program} label={t('code.real')} />
      </section>

      <section className={styles.section}>
        <h2>
          <RichText>{pitfall.title}</RichText>
        </h2>
        <p>
          <RichText>{pitfall.intro}</RichText>
        </p>
        {[pitfall.wrong, pitfall.right].map(({ program, label }) => (
          <Fragment key={program}>
            <h3>{label}</h3>
            <ProgramView id={program} label={label} />
          </Fragment>
        ))}
        <p>
          <RichText>{pitfall.explanation}</RichText>
        </p>
      </section>

      <section className={styles.section}>
        <h2>
          <RichText>{whenToUse.title}</RichText>
        </h2>
        <div className={styles.tradeOffs}>
          {TRADE_OFFS.map((side) => (
            <div key={side}>
              <h3>{t(`code.${side}`)}</h3>
              <ul className={styles.bullets}>
                {whenToUse[side].map((point) => (
                  <li key={point}>
                    <RichText>{point}</RichText>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/** Explains the class part by part. It follows the simulation and can also be used by hand. */
function ClassParts({ parts }: Pick<LessonData['lesson']['code'], 'parts'>) {
  const { t } = useTranslation();
  const adapter = useLanguageAdapter();
  const { code } = useLessonCode();
  const { current } = useRecording();

  // A choice made by hand lasts until the next action in the workbench.
  const [choice, setChoice] = useState<{ readonly id: string; at: RecordedStep } | null>(null);
  const chosen = choice?.at === current ? choice.id : null;
  const executed = parts.find(({ id }) => id === current.code.region);
  const part = parts.find(({ id }) => id === chosen) ?? executed ?? parts[0];
  const classFile = code && classFileWith(code, part?.id);

  return (
    <section className={styles.section}>
      <h2 id="code-parts">{t('code.parts')}</h2>
      <div role="group" aria-labelledby="code-parts" className={styles.parts}>
        {parts.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === part?.id}
            onClick={() => setChoice({ id, at: current })}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.explanation} role="status">
        <p>{part && <RichText>{part.text}</RichText>}</p>
        {part === executed && <p className={styles.muted}>{t('code.lastRun')}</p>}
      </div>
      {classFile ? (
        <CodeView
          adapter={adapter}
          source={classFile.source}
          label={`${t('workbench.class')}: ${classFile.fileName}`}
          fileName={classFile.fileName}
          highlight={classFile.source.regions.find(({ name }) => name === part?.id)}
          maxHeight="24rem"
          canCopy
        />
      ) : (
        <CodeArrival />
      )}
    </section>
  );
}
