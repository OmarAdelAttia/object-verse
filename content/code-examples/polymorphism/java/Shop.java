import static payments.Checkout.checkout;

import payments.BankTransfer;
import payments.Card;
import payments.Cash;
import payments.InstantTransfer;
import payments.PaymentMethod;
import payments.Wallet;

// @region snippet
void main() {
    List<PaymentMethod> payments = List.of(
            new Card(40),
            new Cash(30),
            new Wallet(25),
            new BankTransfer(60),
            new InstantTransfer(60));

    for (PaymentMethod payment : payments) {
        IO.println(checkout(payment, 18));
    }
}
// @end
