import { useEffect, useState } from 'react';

export const PLAYBACK_RATES = [0.5, 1, 2] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];

/** Long enough to read the caption of a step at normal speed. */
export const STEP_DURATION_MS = 2200;

interface PlaybackInput {
  readonly cursor: number;
  readonly lastIndex: number;
  readonly seek: (index: number) => void;
}

/**
 * Advances a recording at a steady pace and stops at its end. It also stops when the page is
 * hidden: nobody is watching, and the lesson may be in use in another tab.
 */
export function usePlayback({ cursor, lastIndex, seek }: PlaybackInput) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState<PlaybackRate>(1);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      seek(cursor + 1);
      if (cursor + 1 >= lastIndex) setIsPlaying(false);
    }, STEP_DURATION_MS / rate);
    return () => clearTimeout(timer);
  }, [isPlaying, cursor, lastIndex, rate, seek]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') setIsPlaying(false);
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  return {
    isPlaying,
    rate,
    setRate,
    pause: () => setIsPlaying(false),
    play: () => {
      if (cursor >= lastIndex) seek(0);
      setIsPlaying(lastIndex > 0);
    },
  };
}
