/// <summary>
/// Runs the requests of the parity tests against the C# classes of the polymorphism lesson. The
/// method <c>Main</c> gets the rules of the page: the bill; the objects, each as its name, its class
/// and its starting money, such as <c>card:Card:40</c>, separated by commas; and the names of the
/// objects that exist before each scenario.
///
/// The requests, with their fields separated by tabs:
/// an object and <c>pay</c>: the object pays the bill through <c>Cashier.Checkout</c>, if it exists.
/// The answer is whether its money changed, the classes whose <c>Pay</c> ran, what the checkout
/// returned, or <c>null</c> when no <c>Pay</c> ran, and the money of each object, <c>null</c> for one
/// that does not exist.
/// An object and <c>add</c>: adds the object, if it does not exist yet, which is accepted. The answer
/// has the same fields.
/// <c>structure</c> and a class: the class that it extends, <c>null</c> for none, whether it writes
/// <c>Pay</c> itself, and the interfaces that it names itself.
/// <c>edge</c>, a class and some money: a new object of the class with that money pays the bill
/// itself. The answer is what <c>Pay</c> returned and the money that is left.
/// </summary>
internal static class PaymentParityRunner
{
    private sealed record Kind(string Type, int Money);

    public static void Main(string[] args)
    {
        int bill = int.Parse(args[0]);
        Dictionary<string, Kind> kinds = [];
        foreach (string entry in args[1].Split(','))
        {
            string[] parts = entry.Split(':');
            kinds[parts[0]] = new Kind(parts[1], int.Parse(parts[2]));
        }
        string[] opening = args[2].Split(',');
        Lines.Serve(() =>
        {
            Dictionary<string, object?> objects = [];
            foreach (string name in kinds.Keys) objects[name] = null;
            foreach (string name in opening) objects[name] = Create(kinds[name]);
            return request => Answer(bill, kinds, objects, request);
        });
    }

    private static string Answer(int bill, Dictionary<string, Kind> kinds, Dictionary<string, object?> objects, string[] request)
    {
        switch (request[0])
        {
            case "structure":
            {
                string name = $"Payments.{request[1]}";
                return Lines.Line(Watch.Base(name), Watch.Declares(name, ["Pay"]).Count > 0, Watch.Interfaces(name));
            }
            case "edge":
            {
                object payment = Watch.Make($"Payments.{request[1]}", int.Parse(request[2]));
                return Lines.Line(Watch.Call(payment, "Pay", bill), Watch.Get(payment, "Money"));
            }
            default:
                return Step(bill, kinds, objects, request[0], request[1]);
        }
    }

    private static string Step(int bill, Dictionary<string, Kind> kinds, Dictionary<string, object?> objects, string target, string type)
    {
        Watch.Entries();
        object? payment = objects[target];
        bool accepted = false;
        object? returned = null;
        if (type == "add")
        {
            if (payment == null)
            {
                objects[target] = Create(kinds[target]);
                accepted = true;
            }
        }
        else if (payment != null)
        {
            object? before = Watch.Get(payment, "Money");
            returned = Watch.CallStatic("Payments.Cashier", "Checkout", payment, bill);
            accepted = !Equals(Watch.Get(payment, "Money"), before);
        }
        List<string> ran = [.. Watch.Entries().Select(entry => entry.Owner)];
        List<object?> money = [.. objects.Values.Select(item => item == null ? null : Watch.Get(item, "Money"))];
        return Lines.Line(accepted, ran, returned, Lines.Text(money));
    }

    private static object Create(Kind kind) => Watch.Make($"Payments.{kind.Type}", kind.Money);
}
