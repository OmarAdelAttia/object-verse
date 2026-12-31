namespace Payments;

// @region checkout
// Asks whatever it gets to pay. It never asks what kind of payment that is.
public static class Cashier
{
    public static string Checkout(IPaymentMethod payment, int bill)
    {
        return payment.Pay(bill);
    }
}
// @end
