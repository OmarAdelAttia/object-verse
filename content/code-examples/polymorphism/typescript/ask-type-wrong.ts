// @region snippet
class Card {
  charge(amount: number): string {
    return `approved ${amount}`;
  }
}

class BankTransfer {
  send(amount: number): string {
    return `pending ${amount}`;
  }
}

class InstantTransfer extends BankTransfer {
  sendNow(amount: number): string {
    return `arrived ${amount}`;
  }
}

class Wallet {
  scan(amount: number): string {
    return `paid ${amount}`;
  }
}

function checkout(payment: object, bill: number): string {
  if (payment instanceof Card) return payment.charge(bill);
  if (payment instanceof BankTransfer) return payment.send(bill); // an instant transfer lands here too
  throw new TypeError("unknown way to pay");
}

console.log(checkout(new Card(), 18));
console.log(checkout(new InstantTransfer(), 18));
try {
  console.log(checkout(new Wallet(), 18));
} catch (error) {
  if (error instanceof TypeError) console.log(`TypeError: ${error.message}`);
}
// @end
