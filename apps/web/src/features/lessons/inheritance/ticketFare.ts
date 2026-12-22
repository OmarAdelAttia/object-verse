import { FARES, type Fare } from '@objectverse/simulation-engine';
import { create } from 'zustand';

interface TicketFare {
  /** The fare in `Ticket`, which every ticket reaches. */
  readonly fare: Fare;
  readonly setFare: (fare: Fare) => void;
}

/**
 * Both parts of the transfer step show the same classes, so they share the one fare of `Ticket`, as
 * all tickets do: a new fare in the first part also prices the tickets of the second. Like the
 * housing of the coffee machines, it is not recorded and completes no task.
 */
export const useTicketFare = create<TicketFare>()((set) => ({
  fare: FARES[0],
  setFare: (fare) => set({ fare }),
}));
