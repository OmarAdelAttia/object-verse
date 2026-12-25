# @region snippet
class Card:
    def charge(self, amount: int) -> str:
        return f"approved {amount}"


class BankTransfer:
    def send(self, amount: int) -> str:
        return f"pending {amount}"


class InstantTransfer(BankTransfer):
    def send_now(self, amount: int) -> str:
        return f"arrived {amount}"


class Wallet:
    def scan(self, amount: int) -> str:
        return f"paid {amount}"


def checkout(payment: object, bill: int) -> str:
    if isinstance(payment, Card):
        return payment.charge(bill)
    if isinstance(payment, BankTransfer):
        return payment.send(bill)  # an instant transfer lands here too
    raise TypeError("unknown way to pay")


print(checkout(Card(), 18))
print(checkout(InstantTransfer(), 18))
try:
    print(checkout(Wallet(), 18))
except TypeError as error:
    print("TypeError:", error)
# @end
