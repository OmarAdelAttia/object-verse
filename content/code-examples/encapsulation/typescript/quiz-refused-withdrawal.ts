import { BankAccount } from "./bank.ts";

// @region snippet
const account = new BankAccount(100);
account.withdraw(30);

console.log(account.withdraw(80));
console.log(account.balance);
// @end
