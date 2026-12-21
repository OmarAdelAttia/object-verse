import { useCallback, useSyncExternalStore } from 'react';
import type { LessonProgress } from '@/domain/lessonProgress.ts';
import { progressRepository } from '@/services/progressRepository.ts';

/**
 * A fact about the progress in a lesson that is not open, such as how many steps are done. It stays
 * right when another tab changes the progress. The fact has to be a simple value, because React
 * compares it to the previous one.
 */
export function useSavedProgress<Fact extends string | number | boolean>(
  lessonId: string,
  select: (progress: LessonProgress | null) => Fact,
): Fact {
  const subscribe = useCallback(
    (onChange: () => void) => progressRepository.subscribe(lessonId, onChange),
    [lessonId],
  );
  return useSyncExternalStore(subscribe, () => select(progressRepository.load(lessonId)));
}
