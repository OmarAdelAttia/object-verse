package payments;

// @region instant
/** A bank transfer that arrives at once. */
public class InstantTransfer extends BankTransfer {
    public InstantTransfer(int money) {
        super(money);
    }
    // @end

    // @region instant-pay
    @Override
    public String pay(int amount) {
        return send(amount) ? "arrived" : "refused";
    }
    // @end
}
