const NOTE = 10; // cash is handed over in notes of 10

// @region contract
// PaymentMethod: what the checkout knows about every way to pay, and nothing more.
// JavaScript has no interfaces, so the contract is written in words:
//   pay(amount)   pays the amount, and returns what happened
// @end

// @region checkout
/** Asks whatever it gets to pay. It never asks what kind of payment that is. */
export function checkout(payment, bill) {
  return payment.pay(bill);
}
// @end

// @region card
/** Pays from a bank account, if the bank agrees. */
export class Card {
  #money;

  constructor(money) {
    this.#money = money;
  }

  get money() {
    return this.#money;
  }
  // @end

  // @region card-pay
  pay(amount) {
    if (amount > this.#money) return "declined";
    this.#money -= amount;
    return "approved";
  }
  // @end
}

// @region cash
/** Notes and coins in a purse. */
export class Cash {
  #money;

  constructor(money) {
    this.#money = money;
  }

  get money() {
    return this.#money;
  }
  // @end

  // @region cash-pay
  pay(amount) {
    if (amount > this.#money) return "not enough cash";
    const handed = Math.min(Math.ceil(amount / NOTE) * NOTE, this.#money);
    this.#money -= amount; // the change comes back into the purse
    return `handed ${handed}, change ${handed - amount}`;
  }
  // @end
}

// @region wallet
/** Money on a phone, which pays when the checkout scans its code. */
export class Wallet {
  #money;

  constructor(money) {
    this.#money = money;
  }

  get money() {
    return this.#money;
  }
  // @end

  // @region wallet-pay
  pay(amount) {
    if (amount > this.#money) return "top up first";
    this.#money -= amount;
    return "paid by phone";
  }
  // @end
}

// @region transfer
/** Sends money from a bank account. The shop receives it the next day. */
export class BankTransfer {
  #money;

  constructor(money) {
    this.#money = money;
  }

  get money() {
    return this.#money;
  }

  _send(amount) {
    if (amount > this.#money) return false;
    this.#money -= amount;
    return true;
  }
  // @end

  // @region transfer-pay
  pay(amount) {
    return this._send(amount) ? "pending" : "refused";
  }
  // @end
}

// @region instant
/** A bank transfer that arrives at once. */
export class InstantTransfer extends BankTransfer {
  // @end

  // @region instant-pay
  pay(amount) {
    return this._send(amount) ? "arrived" : "refused";
  }
  // @end
}
