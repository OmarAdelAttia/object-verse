import { usePreferences, type MotionPreference } from '@/stores/preferences.ts';
import { useMediaQuery } from './useMediaQuery.ts';

/**
 * - `full`: cars roll, springs swing, lines are drawn.
 * - `reduced`: changes fade, nothing moves.
 * - `off`: changes are immediate.
 */
export type MotionLevel = 'full' | 'reduced' | 'off';

export function resolveMotionLevel(
  preference: MotionPreference,
  systemPrefersReduced: boolean,
): MotionLevel {
  if (preference !== 'system') return preference;
  return systemPrefersReduced ? 'reduced' : 'full';
}

export function useMotionLevel(): MotionLevel {
  const preference = usePreferences((state) => state.motion);
  const systemPrefersReduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  return resolveMotionLevel(preference, systemPrefersReduced);
}
