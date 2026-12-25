import type { CSSProperties } from 'react';

/**
 * Places parts of a picture on the timeline of a request, for the lessons that count in beats. Each
 * value becomes a custom property that counts beats, which the styles turn into the delay of an
 * animation. A missing value sets nothing, so a part that the request did not reach keeps no delay.
 */
export function atBeats(
  beats: Readonly<Record<string, number | null | undefined>>,
): CSSProperties | undefined {
  const placed = Object.entries(beats).flatMap(([name, beat]): [string, number][] =>
    typeof beat === 'number' ? [[`--${name}`, beat]] : [],
  );
  return placed.length > 0 ? Object.fromEntries(placed) : undefined;
}
