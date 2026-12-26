import { withoutStatementEnd, type LanguageAdapter } from '@objectverse/language-adapters';
import { BookOpen, Library } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import type { TransferPictureProps } from '@/features/learning/lessonContext.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './LibraryLab.module.scss';
import { useLibrary } from './library.ts';

const BOOKS = [
  { id: 'novel', pages: 3 },
  { id: 'atlas', pages: 2 },
] as const;

/** The line of the program that removes a whole: the novel or the library. */
const releaseCode = (adapter: LanguageAdapter, name: 'novel' | 'library'): string =>
  adapter.write({ kind: 'release', name });

/** What each part removes, and the sentences that tell of it. */
const WHOLES = {
  pages: {
    whole: 'novel',
    start: 'library.startPages',
    after: 'library.afterRecycle',
    already: 'library.recycledAlready',
  },
  books: {
    whole: 'library',
    start: 'library.startBooks',
    after: 'library.afterClose',
    already: 'library.closedAlready',
  },
} as const;

/**
 * A library with two books, as in the programs of the transfer step. The book made its pages, so
 * they go with it. The library holds books from outside, so they stay when it closes. The first
 * part recycles the novel, the second closes the library, and both show the same library.
 */
export function LibraryLab({ part }: TransferPictureProps) {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const { isRecycled, isClosed } = useLibrary();
  // Whether the button of this part removed its whole, or found it gone already.
  const [outcome, setOutcome] = useState<'removed' | 'gone' | null>(null);
  const shelf = useId();
  const books = BOOKS.filter(({ id }) => id !== 'novel' || !isRecycled);
  const { whole, start, after, already } = part === 'pages' ? WHOLES.pages : WHOLES.books;
  const isGone = whole === 'novel' ? isRecycled : isClosed;

  // Each part speaks only of what its own button changes, so that a press in the other part does not
  // make a screen reader announce both. Its button stays, so the focus stays on it after a press.
  const sentence = () => {
    if (outcome === 'removed') return t(after);
    return t(isGone ? already : start);
  };
  const remove = () => {
    const library = useLibrary.getState();
    if (whole === 'novel' ? library.isRecycled : library.isClosed) {
      setOutcome('gone');
      return;
    }
    if (whole === 'novel') library.recycle();
    else library.close();
    setOutcome('removed');
  };

  return (
    <div className={styles.lab}>
      <div className={styles.scene} role="group" aria-label={t('library.label')}>
        <div
          role="group"
          aria-labelledby={shelf}
          className={styles.library}
          data-closed={isClosed || undefined}
        >
          <p id={shelf} className={styles.name}>
            <Library size="1rem" aria-hidden="true" />
            {isDeveloper ? (
              <code dir="ltr">
                {isClosed
                  ? `library = ${adapter.syntax.nothing}`
                  : adapter.syntax.typedName('library', 'Library')}
              </code>
            ) : (
              t('library.library')
            )}
            {isClosed && !isDeveloper && <span className={styles.mark}>{t('library.closed')}</span>}
          </p>
          {!isClosed && <Books books={books} stayed={false} />}
        </div>
        {/* A closed library holds no book any more. The books stand on their own, still there. */}
        {isClosed && <Books books={books} stayed />}
        <p className={styles.sentence} role="status">
          {sentence()}
        </p>
      </div>
      <div className={styles.caption}>
        <Button size="small" onClick={remove}>
          {isDeveloper ? (
            <InlineCode code={withoutStatementEnd(adapter, releaseCode(adapter, whole))} />
          ) : (
            t(whole === 'novel' ? 'library.recycle' : 'library.close')
          )}
        </Button>
        {outcome && <Statement adapter={adapter}>{releaseCode(adapter, whole)}</Statement>}
      </div>
    </div>
  );
}

interface BooksProps {
  readonly books: readonly { readonly id: 'novel' | 'atlas'; readonly pages: number }[];
  /** The library closed, and the books are still there. */
  readonly stayed: boolean;
}

function Books({ books, stayed }: BooksProps) {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  return (
    <ul className={styles.books}>
      {books.map(({ id, pages }) => (
        <li key={id} className={styles.book}>
          <BookOpen size="1.125rem" aria-hidden="true" />
          <span className={styles.title}>
            {isDeveloper ? (
              <code dir="ltr">{adapter.syntax.typedName(id, 'Book')}</code>
            ) : (
              t(`library.${id}`)
            )}
          </span>{' '}
          <span className={styles.pages}>{t('library.pages', { count: pages })}</span>
          {stayed && ' '}
          {stayed && <span className={styles.stayed}>{t('library.stillHere', { book: id })}</span>}
        </li>
      ))}
    </ul>
  );
}
