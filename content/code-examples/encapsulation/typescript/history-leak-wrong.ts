// @region snippet
class BankAccount {
  #balance: number;
  #history: number[];

  constructor(openingBalance: number) {
    this.#balance = openingBalance;
    this.#history = [openingBalance];
  }

  get balance(): number {
    return this.#balance;
  }

  get history(): number[] {
    return this.#history; // the array itself
  }
}

const account = new BankAccount(100);
account.history.push(1000);

console.log(account.balance);
console.log(account.history);
// @end
