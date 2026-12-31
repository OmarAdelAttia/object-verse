import { getLanguageAdapter, type ProgrammingLanguageId } from '@objectverse/language-adapters';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { Late } from '@/components/Late.tsx';
import { useLeftToRight } from '@/i18n/bidi.ts';
import styles from './CodeArrival.module.scss';
import { useShownCode, type ShownCode } from './shownCode.ts';

/** What became of the chosen language, in words, or `null` while it is shown. */
function useArrivalText(shown: ShownCode | null): string | null {
  const { t } = useTranslation();
  // A name such as `C#` keeps its sign after its letter in a sentence from right to left.
  const leftToRight = useLeftToRight();
  const nameOf = (language: ProgrammingLanguageId): string =>
    leftToRight(getLanguageAdapter(language).displayName);
  if (!shown || shown.state === 'shown') return null;
  const language = nameOf(shown.chosen);
  if (shown.state === 'loading') return t('code.loading', { language });
  return shown.code
    ? t('code.notArrivedStillShown', { language, shown: nameOf(shown.language) })
    : t('code.notArrived', { language });
}

/**
 * Says that the code of the chosen language is on its way, after a moment, or that it did not
 * arrive, with a button that asks again. It stands under a list of languages, or in the place of
 * code when no language has arrived yet.
 */
export function CodeArrival() {
  const { t } = useTranslation();
  const shown = useShownCode();
  const text = useArrivalText(shown);
  if (!shown || text === null) return null;
  if (shown.state === 'loading') {
    return (
      <Late>
        <p className={styles.loading}>{text}</p>
      </Late>
    );
  }
  return (
    <div className={styles.failed}>
      <p>{text}</p>
      <Button size="small" onClick={shown.retry}>
        {t('code.retry')}
      </Button>
    </div>
  );
}

/**
 * Tells screen readers what `CodeArrival` shows. A lesson has one, because a page with several
 * lists of languages would otherwise say the same several times.
 */
export function CodeArrivalAnnouncer() {
  const shown = useShownCode();
  const text = useArrivalText(shown);
  return (
    <p role="status" className="visuallyHidden">
      {shown?.state === 'loading' ? <Late>{text}</Late> : text}
    </p>
  );
}
