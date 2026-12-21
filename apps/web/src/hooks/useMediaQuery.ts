import { useCallback, useSyncExternalStore } from 'react';

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/** Matches `$wide` and `$medium` in styles/_breakpoints.scss. */
export const useIsWide = (): boolean => useMediaQuery('(width >= 72rem)');
export const useIsMedium = (): boolean => useMediaQuery('(width >= 46rem)');
