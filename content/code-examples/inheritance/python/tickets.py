# @region snippet
class Ticket:
    fare = 10  # the full fare of one ride, written once

    def price(self) -> int:
        return Ticket.fare


class ReducedTicket(Ticket):
    def price(self) -> int:
        return super().price() // 2  # half of what Ticket asks


class StudentTicket(ReducedTicket):
    needs_card = True  # writes no price: it inherits the reduced one


class FreeTicket(Ticket):
    def price(self) -> int:
        return 0  # replaces the price of Ticket completely


tickets = [Ticket(), ReducedTicket(), StudentTicket(), FreeTicket()]
print(*[ticket.price() for ticket in tickets])
Ticket.fare = 12
print(*[ticket.price() for ticket in tickets])
# @end
