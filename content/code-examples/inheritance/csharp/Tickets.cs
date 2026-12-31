// @region snippet
Ticket[] tickets = [new Ticket(), new ReducedTicket(), new StudentTicket(), new FreeTicket()];
Console.WriteLine(string.Join(" ", tickets.Select(ticket => ticket.Price())));
Ticket.Fare = 12;
Console.WriteLine(string.Join(" ", tickets.Select(ticket => ticket.Price())));

class Ticket
{
    public static int Fare { get; set; } = 10; // the full fare of one ride, written once

    public virtual int Price()
    {
        return Fare;
    }
}

class ReducedTicket : Ticket
{
    public override int Price()
    {
        return base.Price() / 2; // half of what Ticket asks
    }
}

class StudentTicket : ReducedTicket
{
    public bool NeedsCard { get; } = true; // writes no price: it inherits the reduced one
}

class FreeTicket : Ticket
{
    public override int Price()
    {
        return 0; // replaces the price of Ticket completely
    }
}
// @end
