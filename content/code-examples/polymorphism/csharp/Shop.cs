using Payments;
using static Payments.Cashier;

// @region snippet
IPaymentMethod[] payments =
[
    new Card(40),
    new Cash(30),
    new Wallet(25),
    new BankTransfer(60),
    new InstantTransfer(60),
];

foreach (IPaymentMethod payment in payments)
{
    Console.WriteLine(Checkout(payment, 18));
}
// @end
