package payments;

// @region cash
/** Notes and coins in a purse. */
public class Cash implements PaymentMethod {
    private static final int NOTE = 10; // cash is handed over in notes of 10
    private int money;

    public Cash(int money) {
        this.money = money;
    }

    public int getMoney() {
        return money;
    }
    // @end

    // @region cash-pay
    public String pay(int amount) {
        if (amount > money) return "not enough cash";
        int handed = Math.min(Math.ceilDiv(amount, NOTE) * NOTE, money);
        money -= amount; // the change comes back into the purse
        return "handed " + handed + ", change " + (handed - amount);
    }
    // @end
}
