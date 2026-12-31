// @region snippet
IPaymentMethod[] payments = [new Cash(), new GiftCard(), new Card()];
foreach (IPaymentMethod payment in payments)
{
    Console.WriteLine(payment.Pay(5));
}

interface IPaymentMethod
{
    string Pay(int amount);
}

class Card : IPaymentMethod
{
    public string Pay(int amount)
    {
        return $"card {amount}";
    }
}

class Cash : IPaymentMethod
{
    public string Pay(int amount)
    {
        return $"cash {amount}";
    }
}

class GiftCard : Card
{
}
// @end
