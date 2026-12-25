// @region snippet
interface PaymentMethod {
  pay(amount: number): string;
}

class Card implements PaymentMethod {
  pay(amount: number): string {
    return `approved ${amount}`;
  }
}

class BankTransfer implements PaymentMethod {
  pay(amount: number): string {
    return `pending ${amount}`;
  }
}

class InstantTransfer extends BankTransfer {
  override pay(amount: number): string {
    return `arrived ${amount}`;
  }
}

class Wallet implements PaymentMethod {
  pay(amount: number): string {
    return `paid ${amount}`;
  }
}

function checkout(payment: PaymentMethod, bill: number): string {
  return payment.pay(bill);
}

console.log(checkout(new Card(), 18));
console.log(checkout(new InstantTransfer(), 18));
console.log(checkout(new Wallet(), 18));
// @end
