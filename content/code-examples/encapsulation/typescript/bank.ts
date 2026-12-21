// @region cash-box
/** Open data: any code can change the balance and the history. */
export class CashBox {
  balance: number;
  history: number[];

  constructor(balance: number) {
    this.balance = balance;
    this.history = [balance];
  }

  deposit(amount: number): void {
    this.balance += amount;
    this.history.push(amount);
  }

  withdraw(amount: number): void {
    this.balance -= amount;
    this.history.push(-amount);
  }
}
// @end

// @region account
/** Guarded data: the balance changes only through checked methods. */
export class BankAccount {
  static readonly limit = 500; // the most that one withdrawal may take
  // @end

  // @region constructor
  #balance: number;
  #history: number[];

  constructor(openingBalance: number) {
    if (openingBalance < 0) {
      throw new RangeError("an account cannot open below zero");
    }
    this.#balance = openingBalance;
    this.#history = [openingBalance];
  }
  // @end

  // @region balance
  get balance(): number {
    return this.#balance;
  }
  // @end

  // @region deposit
  deposit(amount: number): boolean {
    if (amount <= 0) return false;
    this.#balance += amount;
    this.#history.push(amount);
    return true;
  }
  // @end

  // @region withdraw
  withdraw(amount: number): boolean {
    if (amount <= 0 || amount > BankAccount.limit) return false;
    if (amount > this.#balance) return false;
    this.#balance -= amount;
    this.#history.push(-amount);
    return true;
  }
  // @end

  // @region history
  get history(): number[] {
    return [...this.#history]; // a copy: changing it changes nothing here
  }
  // @end
}
