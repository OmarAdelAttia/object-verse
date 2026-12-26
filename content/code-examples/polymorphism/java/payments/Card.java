package payments;

// @region card
/** Pays from a bank account, if the bank agrees. */
public class Card implements PaymentMethod {
    private int money;

    public Card(int money) {
        this.money = money;
    }

    public int getMoney() {
        return money;
    }
    // @end

    // @region card-pay
    public String pay(int amount) {
        if (amount > money) return "declined";
        money -= amount;
        return "approved";
    }
    // @end
}
