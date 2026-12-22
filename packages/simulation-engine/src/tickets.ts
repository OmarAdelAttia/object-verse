import type { Statement } from './statement.ts';

/**
 * Tickets of a bus company, the second situation of the inheritance lesson. The fare is written
 * once, in `Ticket`. Its subclasses reach it in different ways, so a new fare changes some of their
 * prices and not others. The student ticket stands two levels below `Ticket`.
 */
export const TICKETS = ['ticket', 'reduced', 'student', 'free'] as const;
export type TicketKind = (typeof TICKETS)[number];

/** The classes of the tickets, as the program of the lesson names them. */
export const TICKET_CLASSES: Readonly<Record<TicketKind, string>> = {
  ticket: 'Ticket',
  reduced: 'ReducedTicket',
  student: 'StudentTicket',
  free: 'FreeTicket',
};

/** The class that each ticket class extends. */
export const TICKET_BASE: Readonly<Record<TicketKind, TicketKind | null>> = {
  ticket: null,
  reduced: 'ticket',
  student: 'reduced',
  free: 'ticket',
};

/**
 * How a class writes `price` itself: the fare, half of the price above it, or nothing to pay. A
 * class without a rule inherits `price`.
 */
export type PriceRule = 'fare' | 'half' | 'free';

export const PRICE_RULE: Readonly<Record<TicketKind, PriceRule | null>> = {
  ticket: 'fare',
  reduced: 'half',
  student: null,
  free: 'free',
};

/** The fares that the lab offers, in a currency that the lesson does not name. All are even. */
export const FARES = [10, 12, 14] as const;
export type Fare = (typeof FARES)[number];

export interface PriceCall {
  /** The classes in which the call looked for `price`, from the class of the ticket up. */
  readonly searched: readonly TicketKind[];
  /** The `price` methods that ran, in the order in which they started. */
  readonly ran: readonly TicketKind[];
  readonly price: number;
}

/** Walks up from a class to the first one that writes `price` itself. `Ticket` always does. */
function find(from: TicketKind): { searched: TicketKind[]; found: TicketKind } {
  const searched: TicketKind[] = [];
  for (let owner: TicketKind | null = from; owner; owner = TICKET_BASE[owner]) {
    searched.push(owner);
    if (PRICE_RULE[owner]) return { searched, found: owner };
  }
  throw new Error('Ticket writes price, so every search ends there');
}

/** Runs the `price` of a class, and the one above it that it calls with `super`. */
function run(owner: TicketKind, fare: Fare): { ran: TicketKind[]; price: number } {
  const rule = PRICE_RULE[owner];
  const base = TICKET_BASE[owner];
  if (rule === 'half' && base) {
    const above = run(find(base).found, fare);
    return { ran: [owner, ...above.ran], price: above.price / 2 };
  }
  return { ran: [owner], price: rule === 'free' ? 0 : fare };
}

/** What `price()` does for a ticket of a class while `Ticket` has a fare. */
export function priceCall(kind: TicketKind, fare: Fare): PriceCall {
  const { searched, found } = find(kind);
  return { searched, ...run(found, fare) };
}

/** The line that asks a ticket for its price, such as `student.price()`. */
export const priceStatement = (kind: TicketKind): Statement => ({
  kind: 'call',
  name: kind,
  method: 'price',
  values: [],
});
