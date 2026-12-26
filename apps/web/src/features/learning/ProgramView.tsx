import { useTranslation } from 'react-i18next';
import { CodeArrival } from '@/features/code/CodeArrival.tsx';
import { CodeView } from '@/features/code/CodeView.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import styles from './ProgramView.module.scss';
import { useLessonCode } from './lessonContext.ts';

interface ProgramViewProps {
  readonly id: string;
  readonly label: string;
  readonly showOutput?: boolean;
}

/**
 * A verified program in the chosen language, with the output it really produced, or with the message
 * of the compiler for a program that the compiler refuses on purpose.
 */
export function ProgramView({ id, label, showOutput = true }: ProgramViewProps) {
  const { t } = useTranslation();
  const adapter = useLanguageAdapter();
  const { code } = useLessonCode();
  if (!code) return <CodeArrival />;
  const { source, output, isRefused } = code.program(id);

  return (
    <div className={styles.program}>
      <CodeView
        adapter={adapter}
        source={source}
        label={label}
        fileName={adapter.displayName}
        canCopy
      />
      {showOutput && (
        <div className={styles.output}>
          <span>{t(isRefused ? 'code.refused' : 'code.output')}</span>
          <samp dir="ltr">{output.join('\n')}</samp>
        </div>
      )}
    </div>
  );
}
