// @region snippet
class Ticket {
  static fare = 10; // the full fare of one ride, written once

  price() {
    return Ticket.fare;
  }
}

class ReducedTicket extends Ticket {
  price() {
    return super.price() / 2; // half of what Ticket asks
  }
}

class StudentTicket extends ReducedTicket {
  needsCard = true; // writes no price: it inherits the reduced one
}

class FreeTicket extends Ticket {
  price() {
    return 0; // replaces the price of Ticket completely
  }
}

const tickets = [new Ticket(), new ReducedTicket(), new StudentTicket(), new FreeTicket()];
console.log(...tickets.map((ticket) => ticket.price()));
Ticket.fare = 12;
console.log(...tickets.map((ticket) => ticket.price()));
// @end
