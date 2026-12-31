/// <summary>
/// Runs the ticket classes of the transfer step of the inheritance lesson, which the program
/// <c>Tickets.cs</c> declares after its statements.
///
/// Two requests, with their fields separated by tabs: <c>structure</c> and the name of a class,
/// answered with the class that it extends, <c>null</c> for none, and whether it writes
/// <c>Price</c> itself; and <c>price</c>, a fare and the name of a class, which sets the fare of
/// <c>Ticket</c>, makes a ticket of that class and asks for its price, answered with the classes
/// whose <c>Price</c> ran, in order, and the price.
/// </summary>
internal static class TicketParityRunner
{
    public static void Main()
    {
        Lines.Serve(() => Answer);
    }

    private static string Answer(string[] request)
    {
        string name = request[^1];
        if (request[0] == "structure") return Lines.Line(Watch.Base(name), Watch.Declares(name, ["Price"]).Count > 0);
        Watch.SetStatic("Ticket", "Fare", int.Parse(request[1]));
        object ticket = Watch.Make(name);
        Watch.Entries();
        object? price = Watch.Call(ticket, "Price");
        return Lines.Line(Watch.Entries().Select(entry => entry.Owner).ToList(), price);
    }
}
