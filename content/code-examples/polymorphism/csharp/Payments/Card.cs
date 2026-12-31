namespace Payments;

// @region card
// Pays from a bank account, if the bank agrees.
public class Card : IPaymentMethod
{
    public Card(int money)
    {
        Money = money;
    }

    public int Money { get; private set; }
    // @end

    // @region card-pay
    public string Pay(int amount)
    {
        if (amount > Money) return "declined";
        Money -= amount;
        return "approved";
    }
    // @end
}
