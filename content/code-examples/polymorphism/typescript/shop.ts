import {
  BankTransfer,
  Card,
  Cash,
  checkout,
  InstantTransfer,
  type PaymentMethod,
  Wallet,
} from "./payments.ts";

// @region snippet
const payments: PaymentMethod[] = [
  new Card(40),
  new Cash(30),
  new Wallet(25),
  new BankTransfer(60),
  new InstantTransfer(60),
];

for (const payment of payments) {
  console.log(checkout(payment, 18));
}
// @end
