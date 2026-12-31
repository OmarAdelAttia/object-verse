namespace Payments;

// @region contract
// What the checkout knows about every way to pay, and nothing more.
public interface IPaymentMethod
{
    string Pay(int amount);
}
// @end
