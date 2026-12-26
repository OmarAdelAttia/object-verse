import { CodeArrival } from '@/features/code/CodeArrival.tsx';
import { LanguageSwitch } from '@/features/code/LanguageSwitch.tsx';
import styles from './LessonLanguageSwitch.module.scss';
import { useLessonCode } from './lessonContext.ts';

/**
 * The list of languages in a lesson. A note under it says when the code of the chosen language is
 * on its way or did not arrive, while the lesson still shows the language before.
 */
export function LessonLanguageSwitch() {
  // While no language has arrived, the places of the code say so instead.
  const { code } = useLessonCode();
  return (
    <div className={styles.switch}>
      <LanguageSwitch />
      {code && <CodeArrival />}
    </div>
  );
}
