// @region snippet
static string Checkout(IPaymentMethod payment, int bill)
{
    return payment.Pay(bill);
}

Console.WriteLine(Checkout(new Card(), 18));
Console.WriteLine(Checkout(new InstantTransfer(), 18));
Console.WriteLine(Checkout(new Wallet(), 18));

interface IPaymentMethod
{
    string Pay(int amount);
}

class Card : IPaymentMethod
{
    public string Pay(int amount)
    {
        return $"approved {amount}";
    }
}

class BankTransfer : IPaymentMethod
{
    public virtual string Pay(int amount)
    {
        return $"pending {amount}";
    }
}

class InstantTransfer : BankTransfer
{
    public override string Pay(int amount)
    {
        return $"arrived {amount}";
    }
}

class Wallet : IPaymentMethod
{
    public string Pay(int amount)
    {
        return $"paid {amount}";
    }
}
// @end
