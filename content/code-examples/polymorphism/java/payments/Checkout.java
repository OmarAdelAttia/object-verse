package payments;

// @region checkout
/** Asks whatever it gets to pay. It never asks what kind of payment that is. */
public class Checkout {
    public static String checkout(PaymentMethod payment, int bill) {
        return payment.pay(bill);
    }
}
// @end
