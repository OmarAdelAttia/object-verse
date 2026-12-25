import { createTransferStore } from '@/stores/createTransferStore.ts';
import { useMemorySession } from './session.ts';

interface Documents {
  /** The learner corrected the shared document through the link. */
  readonly isCorrected: boolean;
  /** The learner made a copy of their own and changed it. */
  readonly hasCopy: boolean;
  readonly correct: () => void;
  readonly makeCopy: () => void;
}

/**
 * Both parts of the transfer step show the same documents, so they share them: a correction in
 * the first part is also in the shared document of the second, and a copy made in the second also
 * stands in the first. Like the playlist of the player, it is not recorded, completes no task and
 * starts over with the lesson.
 */
export const useDocuments = createTransferStore<Documents>(useMemorySession, (set) => ({
  isCorrected: false,
  hasCopy: false,
  correct: () => set({ isCorrected: true }),
  makeCopy: () => set({ hasCopy: true }),
}));
