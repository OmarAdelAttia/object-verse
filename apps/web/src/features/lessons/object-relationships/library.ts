import { createTransferStore } from '@/stores/createTransferStore.ts';
import { useAssemblySession } from './session.ts';

interface Library {
  /** The learner recycled the novel, and its pages went with it. */
  readonly isRecycled: boolean;
  /** The learner closed the library, and its books stayed. */
  readonly isClosed: boolean;
  readonly recycle: () => void;
  readonly close: () => void;
}

/**
 * Both parts of the transfer step show the same library, so they share it: a novel recycled in the
 * first part is gone in the second too, and a library closed in the second is closed in the first.
 * Like the documents of lesson 8.1, it is not recorded, completes no task and starts over with the
 * lesson.
 */
export const useLibrary = createTransferStore<Library>(useAssemblySession, (set) => ({
  isRecycled: false,
  isClosed: false,
  recycle: () => set({ isRecycled: true }),
  close: () => set({ isClosed: true }),
}));
