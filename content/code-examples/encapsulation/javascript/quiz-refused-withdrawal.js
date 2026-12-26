import { BankAccount } from "./bank.js";

// @region snippet
const account = new BankAccount(100);
account.withdraw(30);

console.log(account.withdraw(80));
console.log(account.balance);
// @end
