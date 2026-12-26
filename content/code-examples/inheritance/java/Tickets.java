// @region snippet
class Ticket {
    static int fare = 10; // the full fare of one ride, written once

    int price() {
        return fare;
    }
}

class ReducedTicket extends Ticket {
    @Override
    int price() {
        return super.price() / 2; // half of what Ticket asks
    }
}

class StudentTicket extends ReducedTicket {
    final boolean needsCard = true; // writes no price: it inherits the reduced one
}

class FreeTicket extends Ticket {
    @Override
    int price() {
        return 0; // replaces the price of Ticket completely
    }
}

void main() {
    List<Ticket> tickets =
            List.of(new Ticket(), new ReducedTicket(), new StudentTicket(), new FreeTicket());
    IO.println(tickets.stream().map(Ticket::price).toList());
    Ticket.fare = 12;
    IO.println(tickets.stream().map(Ticket::price).toList());
}
// @end
