import { useTranslation } from 'react-i18next';
import { CodeArrival } from '@/features/code/CodeArrival.tsx';
import { CodeView } from '@/features/code/CodeView.tsx';
import { collectStatements } from '@/features/code/collectStatements.ts';
import { classFileWith } from '@/features/code/createCodeExamples.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { LessonLanguageSwitch } from '../LessonLanguageSwitch.tsx';
import { useLessonCode, useRecording } from '../lessonContext.ts';
import styles from './CodePanel.module.scss';

interface CodePanelProps {
  /** Shown instead of the program while no statement has run. */
  readonly emptyProgram: string;
}

/** The statements run so far, and the class with the lines that the current one executed. */
export function CodePanel({ emptyProgram }: CodePanelProps) {
  const { t } = useTranslation();
  const mode = usePreferences((state) => state.mode);
  const adapter = useLanguageAdapter();
  const { code } = useLessonCode();
  const { steps, current } = useRecording();
  const statements = steps.map(({ code }) => code.statements);
  const program = collectStatements(statements, current.index, adapter);
  const classFile = code && classFileWith(code, current.code.region);

  return (
    <div className={styles.panel}>
      {/* Developer mode has this switch next to the explanation already. */}
      {mode === 'realLife' && <LessonLanguageSwitch />}
      <section>
        <h3 className={styles.heading}>{t('workbench.program')}</h3>
        {program.lines.length === 0 ? (
          <p className={styles.note}>{emptyProgram}</p>
        ) : (
          <CodeView
            adapter={adapter}
            source={program}
            label={t('workbench.program')}
            highlight={program.highlight}
            maxHeight="11rem"
          />
        )}
      </section>
      <section>
        <h3 className={styles.heading}>{t('workbench.class')}</h3>
        {classFile ? (
          <CodeView
            adapter={adapter}
            source={classFile.source}
            label={`${t('workbench.class')}: ${classFile.fileName}`}
            fileName={classFile.fileName}
            highlight={classFile.source.regions.find(({ name }) => name === current.code.region)}
            maxHeight="18rem"
            canCopy
          />
        ) : (
          <CodeArrival />
        )}
      </section>
      <p className={styles.note}>{t('workbench.simulated')}</p>
    </div>
  );
}
