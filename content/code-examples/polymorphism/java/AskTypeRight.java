// @region snippet
interface PaymentMethod {
    String pay(int amount);
}

class Card implements PaymentMethod {
    public String pay(int amount) {
        return "approved " + amount;
    }
}

class BankTransfer implements PaymentMethod {
    public String pay(int amount) {
        return "pending " + amount;
    }
}

class InstantTransfer extends BankTransfer {
    @Override
    public String pay(int amount) {
        return "arrived " + amount;
    }
}

class Wallet implements PaymentMethod {
    public String pay(int amount) {
        return "paid " + amount;
    }
}

String checkout(PaymentMethod payment, int bill) {
    return payment.pay(bill);
}

void main() {
    IO.println(checkout(new Card(), 18));
    IO.println(checkout(new InstantTransfer(), 18));
    IO.println(checkout(new Wallet(), 18));
}
// @end
