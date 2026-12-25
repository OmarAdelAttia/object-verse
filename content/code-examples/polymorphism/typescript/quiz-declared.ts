// @region snippet
class BankTransfer {
  pay(amount: number): string {
    return `pending ${amount}`;
  }
}

class InstantTransfer extends BankTransfer {
  override pay(amount: number): string {
    return `arrived ${amount}`;
  }
}

const transfer: BankTransfer = new InstantTransfer();
console.log(transfer.pay(18));
// @end
