import { FARES, type Fare } from '@objectverse/simulation-engine';
import { createTransferStore } from '@/stores/createTransferStore.ts';
import { useVehicleSession } from './session.ts';

interface TicketFare {
  /** The fare in `Ticket`, which every ticket reaches. */
  readonly fare: Fare;
  readonly setFare: (fare: Fare) => void;
}

/**
 * Both parts of the transfer step show the same classes, so they share the one fare of `Ticket`, as
 * all tickets do: a new fare in the first part also prices the tickets of the second. It is not
 * recorded, completes no task and starts over with the lesson.
 */
export const useTicketFare = createTransferStore<TicketFare>(useVehicleSession, (set) => ({
  fare: FARES[0],
  setFare: (fare) => set({ fare }),
}));
