package payments;

// @region transfer
/** Sends money from a bank account. The shop receives it the next day. */
public class BankTransfer implements PaymentMethod {
    private int money;

    public BankTransfer(int money) {
        this.money = money;
    }

    public int getMoney() {
        return money;
    }

    protected boolean send(int amount) {
        if (amount > money) return false;
        money -= amount;
        return true;
    }
    // @end

    // @region transfer-pay
    public String pay(int amount) {
        return send(amount) ? "pending" : "refused";
    }
    // @end
}
