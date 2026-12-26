package payments;

// @region contract
/** What the checkout knows about every way to pay, and nothing more. */
public interface PaymentMethod {
    String pay(int amount);
}
// @end
