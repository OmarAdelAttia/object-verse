import { BankAccount } from "./bank.js";

// @region snippet
const account = new BankAccount(100);

try {
  account.balance = 1000; // balance has a getter and no setter
} catch (error) {
  if (error instanceof TypeError) console.log("TypeError");
}

console.log(account.balance);
// @end
