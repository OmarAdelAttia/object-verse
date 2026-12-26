// @region snippet
// PaymentMethod, the contract: pay(amount) returns what happened.

class Card {
  pay(amount) {
    return `approved ${amount}`;
  }
}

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

class Wallet {
  pay(amount) {
    return `paid ${amount}`;
  }
}

function checkout(payment, bill) {
  return payment.pay(bill);
}

console.log(checkout(new Card(), 18));
console.log(checkout(new InstantTransfer(), 18));
console.log(checkout(new Wallet(), 18));
// @end
