// @region snippet
class Card {
  pay(amount) {
    return `card ${amount}`;
  }
}

class Cash {
  pay(amount) {
    return `cash ${amount}`;
  }
}

class GiftCard extends Card {}

for (const payment of [new Cash(), new GiftCard(), new Card()]) {
  console.log(payment.pay(5));
}
// @end
