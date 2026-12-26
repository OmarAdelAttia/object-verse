import { BankTransfer, Card, Cash, checkout, InstantTransfer, Wallet } from "./payments.js";

// @region snippet
const payments = [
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
