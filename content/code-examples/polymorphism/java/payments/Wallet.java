package payments;

// @region wallet
/** Money on a phone, which pays when the checkout scans its code. */
public class Wallet implements PaymentMethod {
    private int money;

    public Wallet(int money) {
        this.money = money;
    }

    public int getMoney() {
        return money;
    }
    // @end

    // @region wallet-pay
    public String pay(int amount) {
        if (amount > money) return "top up first";
        money -= amount;
        return "paid by phone";
    }
    // @end
}
