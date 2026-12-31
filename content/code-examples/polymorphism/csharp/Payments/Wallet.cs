namespace Payments;

// @region wallet
// Money on a phone, which pays when the checkout scans its code.
public class Wallet : IPaymentMethod
{
    public Wallet(int money)
    {
        Money = money;
    }

    public int Money { get; private set; }
    // @end

    // @region wallet-pay
    public string Pay(int amount)
    {
        if (amount > Money) return "top up first";
        Money -= amount;
        return "paid by phone";
    }
    // @end
}
