namespace Payments;

// @region instant
// A bank transfer that arrives at once.
public class InstantTransfer : BankTransfer
{
    public InstantTransfer(int money) : base(money)
    {
    }
    // @end

    // @region instant-pay
    public override string Pay(int amount)
    {
        return Send(amount) ? "arrived" : "refused";
    }
    // @end
}
