# @region snippet
class Card:
    def pay(self, amount: int) -> str:
        return f"card {amount}"


class Cash:
    def pay(self, amount: int) -> str:
        return f"cash {amount}"


class GiftCard(Card):
    pass


for payment in [Cash(), GiftCard(), Card()]:
    print(payment.pay(5))
# @end
