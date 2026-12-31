namespace Payments;

// @region transfer
// Sends money from a bank account. The shop receives it the next day.
public class BankTransfer : IPaymentMethod
{
    public BankTransfer(int money)
    {
        Money = money;
    }

    public int Money { get; private set; }

    protected bool Send(int amount)
    {
        if (amount > Money) return false;
        Money -= amount;
        return true;
    }
    // @end

    // @region transfer-pay
    public virtual string Pay(int amount)
    {
        return Send(amount) ? "pending" : "refused";
    }
    // @end
}
