// @region snippet
class BankTransfer {
  pay(amount) {
    return `pending ${amount}`;
  }
}

class InstantTransfer extends BankTransfer {
  pay(amount) {
    return `arrived ${amount}`;
  }
}

/** @type {BankTransfer} */
const transfer = new InstantTransfer();
console.log(transfer.pay(18));
// @end
