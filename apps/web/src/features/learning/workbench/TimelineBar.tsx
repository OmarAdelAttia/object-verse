import { Pause, Play, SkipBack, StepBack, StepForward } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { IconButton } from '@/components/IconButton.tsx';
import { useLesson, useRecording } from '../lessonContext.ts';
import styles from './TimelineBar.module.scss';
import { PLAYBACK_RATES, usePlayback, type PlaybackRate } from './usePlayback.ts';

/** More marks than this would touch each other on a phone. */
const MOST_MARKS = 24;

/**
 * Plays, scrubs and steps through everything that has happened. Like a media player, it runs from
 * left to right in every language.
 */
export function TimelineBar() {
  const { t } = useTranslation();
  const { steps, current, narrate } = useRecording();
  const { seek } = useLesson().session.getState();
  const cursor = current.index;
  const lastIndex = steps.length - 1;
  const playback = usePlayback({ cursor, lastIndex, seek });

  const position = t('timeline.position', { current: cursor, total: lastIndex });
  const goTo = (index: number) => {
    playback.pause();
    seek(index);
  };

  return (
    <div role="group" aria-label={t('timeline.title')} dir="ltr" className={styles.timeline}>
      <div className={styles.buttons}>
        <IconButton
          icon={SkipBack}
          label={t('timeline.restart')}
          isDisabled={cursor === 0}
          onClick={() => goTo(0)}
        />
        <IconButton
          icon={StepBack}
          label={t('timeline.previous')}
          isDisabled={cursor === 0}
          onClick={() => goTo(cursor - 1)}
        />
        <IconButton
          icon={playback.isPlaying ? Pause : Play}
          label={playback.isPlaying ? t('timeline.pause') : t('timeline.play')}
          isDisabled={lastIndex === 0}
          onClick={playback.isPlaying ? playback.pause : playback.play}
        />
        <IconButton
          icon={StepForward}
          label={t('timeline.next')}
          isDisabled={cursor === lastIndex}
          onClick={() => goTo(cursor + 1)}
        />
      </div>

      <div className={styles.track}>
        {lastIndex > 0 && lastIndex <= MOST_MARKS && (
          <div className={styles.marks} aria-hidden="true">
            {steps.map(({ index, status }) => (
              <i
                key={index}
                style={{ insetInlineStart: `${(index / lastIndex) * 100}%` }}
                data-past={index <= cursor}
                data-refused={status === 'refused' || undefined}
              />
            ))}
          </div>
        )}
        <input
          type="range"
          min={0}
          max={Math.max(lastIndex, 1)}
          value={cursor}
          disabled={lastIndex === 0}
          onChange={(event) => goTo(event.target.valueAsNumber)}
          aria-label={t('timeline.title')}
          aria-valuetext={`${position}. ${narrate(cursor).join(' ')}`}
        />
      </div>

      <bdi className={styles.position}>{position}</bdi>
      <label className={styles.rate}>
        <span className="visuallyHidden">{t('timeline.speed')}</span>
        <select
          value={playback.rate}
          onChange={(event) => playback.setRate(Number(event.target.value) as PlaybackRate)}
        >
          {PLAYBACK_RATES.map((rate) => (
            <option key={rate} value={rate}>
              {t('timeline.speedValue', { rate })}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
