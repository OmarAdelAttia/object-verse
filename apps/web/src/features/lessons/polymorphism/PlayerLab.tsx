import { withoutStatementEnd, type LanguageAdapter } from '@objectverse/language-adapters';
import {
  FIRST_ITEMS,
  MEDIA_CLASSES,
  MEDIA_ITEMS,
  PLAY_RETURNS,
  PLAY_WAY,
  playCall,
  playStatement,
  type MediaItem,
  type MediaKind,
  type PlayCall,
} from '@objectverse/simulation-engine';
import { AudioLines, Film, Headphones, Mic, Play, Radio, type LucideIcon } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import type { TransferPictureProps } from '@/features/learning/lessonContext.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './PlayerLab.module.scss';
import { usePlayer } from './player.ts';

/** What the learner did last: add the radio station, or press Play on an item. */
type Request = { readonly type: 'add' } | { readonly type: 'play'; readonly item: MediaItem };

const ICONS: Readonly<Record<MediaKind, LucideIcon>> = {
  media: Headphones,
  song: AudioLines,
  film: Film,
  podcast: Mic,
  radio: Radio,
};

/** The line that adds the radio station to the playlist of the program. */
const addCode = ({ syntax }: LanguageAdapter): string =>
  `${syntax.append('playlist', syntax.construct('Radio', ''))}${syntax.statementEnd}`;

/**
 * A media player whose playlist holds media. The learner presses Play on an item and sees whose
 * `play` runs: the one of `Media` for the song, which writes none, and its own for every other
 * kind. Adding a radio station adds a class and changes nothing else. Both parts show the one
 * playlist. What the learner did last belongs to each part.
 */
export function PlayerLab({ part }: TransferPictureProps) {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const hasRadio = usePlayer((player) => player.hasRadio);
  const [last, setLast] = useState<Request | null>(null);
  const radioButton = useRef<HTMLButtonElement>(null);
  /** The radio station was added in this part, so its button takes the focus as soon as it exists. */
  const focusesRadio = useRef(false);
  const items: readonly MediaItem[] = hasRadio ? MEDIA_ITEMS : FIRST_ITEMS;
  const played = last?.type === 'play' ? last.item : null;
  const call = played ? playCall(played) : null;

  const add = () => {
    focusesRadio.current = true;
    usePlayer.getState().addRadio();
    setLast({ type: 'add' });
  };

  // The pressed button is gone after adding. The focus moves on to playing the radio station, which
  // is what the learner does next, before the browser shows the change. An effect does it, because
  // the button exists only after this render, and `flushSync` would split `react-dom` out of the
  // script that every page loads.
  useLayoutEffect(() => {
    if (!hasRadio || !focusesRadio.current) return;
    focusesRadio.current = false;
    radioButton.current?.focus({ preventScroll: true });
  }, [hasRadio]);

  return (
    <div className={styles.lab}>
      <div className={styles.scene}>
        <span className={styles.label}>{t('player.label')}</span>
        <ul className={styles.tree}>
          <li className={styles.item}>
            <MediaCard kind="media" call={call} isPlayed={false} isNew={false} />
            <ul className={styles.subclasses} aria-label={t('player.playlist')}>
              {items.map((item) => (
                <li key={item} className={styles.item}>
                  <MediaCard
                    kind={item}
                    call={call}
                    isPlayed={played === item}
                    isNew={last?.type === 'add' && item === 'radio'}
                  />
                </li>
              ))}
            </ul>
          </li>
        </ul>
        <Sentence part={part} last={last} />
      </div>
      <div className={styles.caption}>
        <div role="group" aria-label={t('player.play')} className={styles.buttons}>
          <span className={styles.groupName} aria-hidden="true">
            {t('player.play')}
          </span>
          {items.map((item) => (
            <Button
              key={item}
              {...(item === 'radio' && { ref: radioButton })}
              size="small"
              className={styles.choice}
              aria-pressed={played === item}
              onClick={() => setLast({ type: 'play', item })}
            >
              {isDeveloper ? (
                <InlineCode
                  code={withoutStatementEnd(adapter, adapter.write(playStatement(item)))}
                />
              ) : (
                t(`player.items.${item}`)
              )}
            </Button>
          ))}
        </div>
        {part === 'new-kind' && !hasRadio && (
          <Button size="small" variant="primary" onClick={add}>
            {isDeveloper ? (
              <InlineCode code={withoutStatementEnd(adapter, addCode(adapter))} />
            ) : (
              t('player.add')
            )}
          </Button>
        )}
        {last && (
          <Statement adapter={adapter}>
            {last.type === 'add' ? addCode(adapter) : adapter.write(playStatement(last.item))}
          </Statement>
        )}
      </div>
    </div>
  );
}

interface MediaCardProps {
  readonly kind: MediaKind;
  /** The latest call of `play`, which may have run the method of this class. */
  readonly call: PlayCall | null;
  /** The latest call played this item. */
  readonly isPlayed: boolean;
  readonly isNew: boolean;
}

/** A class of the player and the `play` it writes, or the note that it inherits the one of Media. */
function MediaCard({ kind, call, isPlayed, isNew }: MediaCardProps) {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const Icon = ICONS[kind];
  const way = PLAY_WAY[kind];
  const isBase = kind === 'media';
  const ran = call?.ran === kind;
  const isReplaced = call?.overridden === kind;
  const name = isBase ? t('player.media') : t(`player.items.${kind}`);

  const rule = () => {
    if (isDeveloper) {
      const play = `${adapter.member('play')}()`;
      // The classes below replace the play of Media, which C# allows only for a `virtual` one.
      const overridable = isBase ? adapter.syntax.overridable(play) : play;
      const code = !isBase && way ? adapter.syntax.overriding(play) : overridable;
      return <code dir="ltr">{code}</code>;
    }
    return way ? t(`player.ways.${way}`) : t('player.inherits');
  };
  const tag = () => {
    if (isBase) return null;
    if (isDeveloper) return t(way ? 'player.codeTag.own' : 'player.codeTag.inherits');
    return way ? t('player.own') : null;
  };
  const tagText = tag();

  return (
    <div
      role="group"
      aria-label={isDeveloper ? t('player.classLabel', { name: MEDIA_CLASSES[kind] }) : name}
      className={styles.card}
      data-played={isPlayed || undefined}
      data-new={isNew || undefined}
    >
      <p className={styles.head}>
        <Icon className={styles.icon} size="1.125rem" aria-hidden="true" />
        {isDeveloper ? (
          <code dir="ltr" className={styles.name}>
            {MEDIA_CLASSES[kind]}
          </code>
        ) : (
          <span className={styles.name}>{name}</span>
        )}
        {!isBase && (
          <>
            {' '}
            <span className={styles.kindOf}>{t('player.kindOf')}</span>
          </>
        )}
        {isNew && (
          <>
            {' '}
            <span className={styles.new}>{t('player.new')}</span>
          </>
        )}
      </p>
      <p className={styles.row} data-ran={ran || undefined} data-replaced={isReplaced || undefined}>
        {ran && (
          <Play className={styles.mark} size="0.75rem" fill="currentColor" aria-hidden="true" />
        )}
        <span className={styles.rule}>
          {rule()}
          {ran && <span className="visuallyHidden"> ({t('tile.mark.ran')})</span>}
        </span>
        {tagText && (
          <>
            {' '}
            <span className={styles.tag}>{tagText}</span>
          </>
        )}
        {isReplaced && (
          <>
            {' '}
            <span className={styles.replaced}>{t('tile.mark.replaced')}</span>
          </>
        )}
      </p>
      {isPlayed && call && (
        <p className={styles.result}>
          <Play size="0.875rem" aria-hidden="true" />
          {isDeveloper ? (
            <code dir="ltr">{adapter.literal(PLAY_RETURNS[call.way])}</code>
          ) : (
            t(`player.ways.${call.way}`)
          )}
        </p>
      )}
    </div>
  );
}

interface SentenceProps {
  readonly part: string;
  readonly last: Request | null;
}

function Sentence({ part, last }: SentenceProps) {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const hasRadio = usePlayer((player) => player.hasRadio);
  const sentence = () => {
    if (last)
      return last.type === 'add' ? t('player.added') : t('player.played', { item: last.item });
    if (part !== 'new-kind') return t('player.start.own-play');
    // Learners who come back after adding the radio station find it in the playlist already.
    return hasRadio ? t('player.start.added') : t('player.start.new-kind');
  };
  // The focus stays on the button that was pressed, so a screen reader announces the sentence.
  return (
    <p className={styles.sentence} role="status">
      {sentence()}
    </p>
  );
}
