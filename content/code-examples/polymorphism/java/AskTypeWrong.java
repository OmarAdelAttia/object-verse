// @region snippet
class Card {
    String charge(int amount) {
        return "approved " + amount;
    }
}

class BankTransfer {
    String send(int amount) {
        return "pending " + amount;
    }
}

class InstantTransfer extends BankTransfer {
    String sendNow(int amount) {
        return "arrived " + amount;
    }
}

class Wallet {
    String scan(int amount) {
        return "paid " + amount;
    }
}

String checkout(Object payment, int bill) {
    if (payment instanceof Card card) return card.charge(bill);
    // an instant transfer lands here too
    if (payment instanceof BankTransfer transfer) return transfer.send(bill);
    throw new IllegalArgumentException("unknown way to pay");
}

void main() {
    IO.println(checkout(new Card(), 18));
    IO.println(checkout(new InstantTransfer(), 18));
    try {
        IO.println(checkout(new Wallet(), 18));
    } catch (IllegalArgumentException error) {
        IO.println("IllegalArgumentException: " + error.getMessage());
    }
}
// @end
