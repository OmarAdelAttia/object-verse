// @region snippet
class BankTransfer {
    String pay(int amount) {
        return "pending " + amount;
    }
}

class InstantTransfer extends BankTransfer {
    @Override
    String pay(int amount) {
        return "arrived " + amount;
    }
}

void main() {
    BankTransfer transfer = new InstantTransfer();
    IO.println(transfer.pay(18));
}
// @end
