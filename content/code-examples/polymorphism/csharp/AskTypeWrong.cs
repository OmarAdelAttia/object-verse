// @region snippet
static string Checkout(object payment, int bill)
{
    if (payment is Card card) return card.Charge(bill);
    // an instant transfer lands here too
    if (payment is BankTransfer transfer) return transfer.Send(bill);
    throw new ArgumentException("unknown way to pay");
}

Console.WriteLine(Checkout(new Card(), 18));
Console.WriteLine(Checkout(new InstantTransfer(), 18));
try
{
    Console.WriteLine(Checkout(new Wallet(), 18));
}
catch (ArgumentException error)
{
    Console.WriteLine($"ArgumentException: {error.Message}");
}

class Card
{
    public string Charge(int amount)
    {
        return $"approved {amount}";
    }
}

class BankTransfer
{
    public string Send(int amount)
    {
        return $"pending {amount}";
    }
}

class InstantTransfer : BankTransfer
{
    public string SendNow(int amount)
    {
        return $"arrived {amount}";
    }
}

class Wallet
{
    public string Scan(int amount)
    {
        return $"paid {amount}";
    }
}
// @end
