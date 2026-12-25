import { createTransferStore } from '@/stores/createTransferStore.ts';
import { usePaymentSession } from './session.ts';

interface Player {
  /** The learner added the radio station to the playlist. */
  readonly hasRadio: boolean;
  readonly addRadio: () => void;
}

/**
 * Both parts of the transfer step show the same player, so they share its playlist: a radio station
 * added in the first part also plays in the second. Like the fare of the tickets, it is not recorded,
 * completes no task and starts over with the lesson.
 */
export const usePlayer = createTransferStore<Player>(usePaymentSession, (set) => ({
  hasRadio: false,
  addRadio: () => set({ hasRadio: true }),
}));
