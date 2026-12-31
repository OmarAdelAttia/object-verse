namespace Payments;

// @region cash
// Notes and coins in a purse.
public class Cash : IPaymentMethod
{
    private const int Note = 10; // cash is handed over in notes of 10

    public Cash(int money)
    {
        Money = money;
    }

    public int Money { get; private set; }
    // @end

    // @region cash-pay
    public string Pay(int amount)
    {
        if (amount > Money) return "not enough cash";
        int handed = Math.Min((int)Math.Ceiling(amount / (double)Note) * Note, Money);
        Money -= amount; // the change comes back into the purse
        return $"handed {handed}, change {handed - amount}";
    }
    // @end
}
