import { create } from 'zustand';

interface Player {
  /** The learner added the radio station to the playlist. */
  readonly hasRadio: boolean;
  readonly addRadio: () => void;
}

/**
 * Both parts of the transfer step show the same player, so they share its playlist: a radio station
 * added in the first part also plays in the second. Like the fare of the tickets, it is not recorded
 * and completes no task.
 */
export const usePlayer = create<Player>()((set) => ({
  hasRadio: false,
  addRadio: () => set({ hasRadio: true }),
}));
