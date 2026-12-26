import { BankAccount } from "./bank.js";

// @region snippet
const account = new BankAccount(100);

console.log(account.deposit(50));
console.log(account.withdraw(500));
console.log(account.withdraw(30));
console.log(account.balance);
console.log(account.history);
// @end
