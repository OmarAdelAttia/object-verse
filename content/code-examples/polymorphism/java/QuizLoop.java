// @region snippet
interface PaymentMethod {
    String pay(int amount);
}

class Card implements PaymentMethod {
    public String pay(int amount) {
        return "card " + amount;
    }
}

class Cash implements PaymentMethod {
    public String pay(int amount) {
        return "cash " + amount;
    }
}

class GiftCard extends Card {}

void main() {
    for (PaymentMethod payment : List.of(new Cash(), new GiftCard(), new Card())) {
        IO.println(payment.pay(5));
    }
}
// @end
