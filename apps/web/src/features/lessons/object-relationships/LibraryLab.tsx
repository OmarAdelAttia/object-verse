import type { LanguageAdapter } from '@objectverse/language-adapters';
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
import { nothingLiteral } from './assemblyPicture.ts';
import styles from './LibraryLab.module.scss';

const BOOKS = [
  { id: 'novel', pages: 3 },
  { id: 'atlas', pages: 2 },
] as const;

/** The line of the program that removes a whole: the novel or the library. */
const releaseCode = (adapter: LanguageAdapter, name: 'novel' | 'library'): string =>
  `${name} = ${nothingLiteral(adapter)}${adapter.id === 'python' ? '' : ';'}`;

/**
 * A library with two books, as in the programs of the transfer step. The book made its pages, so
 * they go with it. The library holds books from outside, so they stay when it closes. Each part of
 * the step asks about one of the two, and the picture keeps what the learner did in both.
 */
export function LibraryLab({ part }: TransferPictureProps) {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const [isRecycled, setRecycled] = useState(false);
  const [isClosed, setClosed] = useState(false);
  const [last, setLast] = useState<'novel' | 'library' | null>(null);
  const shelf = useId();
  const books = BOOKS.filter(({ id }) => id !== 'novel' || !isRecycled);

  const sentence = () => {
    if (isRecycled && isClosed) return t('library.afterBoth');
    if (isRecycled) return t('library.afterRecycle');
    if (isClosed) return t('library.afterClose');
    return t('library.start');
  };

  return (
    <div className={styles.lab}>
      <div className={styles.scene}>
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
                {isClosed ? `library = ${nothingLiteral(adapter)}` : 'library: Library'}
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
        {part === 'pages' ? (
          <Button
            size="small"
            disabled={isRecycled}
            onClick={() => {
              setRecycled(true);
              setLast('novel');
            }}
          >
            {isDeveloper ? (
              <InlineCode code={releaseCode(adapter, 'novel').replace(/;$/, '')} />
            ) : (
              t('library.recycle')
            )}
          </Button>
        ) : (
          <Button
            size="small"
            disabled={isClosed}
            onClick={() => {
              setClosed(true);
              setLast('library');
            }}
          >
            {isDeveloper ? (
              <InlineCode code={releaseCode(adapter, 'library').replace(/;$/, '')} />
            ) : (
              t('library.close')
            )}
          </Button>
        )}
        {last && <Statement adapter={adapter}>{releaseCode(adapter, last)}</Statement>}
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
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  return (
    <ul className={styles.books}>
      {books.map(({ id, pages }) => (
        <li key={id} className={styles.book}>
          <BookOpen size="1.125rem" aria-hidden="true" />
          <span className={styles.title}>
            {isDeveloper ? <code dir="ltr">{`${id}: Book`}</code> : t(`library.${id}`)}
          </span>{' '}
          <span className={styles.pages}>{t('library.pages', { count: pages })}</span>
          {stayed && ' '}
          {stayed && <span className={styles.stayed}>{t('library.stillHere', { book: id })}</span>}
        </li>
      ))}
    </ul>
  );
}
