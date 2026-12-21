import { BankAccount } from "./bank.ts";

// @region snippet
const account = new BankAccount(100);

try {
  // @ts-expect-error balance has a getter and no setter
  account.balance = 1000;
} catch (error) {
  if (error instanceof TypeError) console.log("TypeError");
}

console.log(account.balance);
// @end
