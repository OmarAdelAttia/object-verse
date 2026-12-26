// @region snippet
class BankAccount {
  #balance;
  #history;

  constructor(openingBalance) {
    this.#balance = openingBalance;
    this.#history = [openingBalance];
  }

  get balance() {
    return this.#balance;
  }

  get history() {
    return this.#history; // the array itself
  }
}

const account = new BankAccount(100);
account.history.push(1000);

console.log(account.balance);
console.log(account.history);
// @end
