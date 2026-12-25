from typing import Protocol


# @region snippet
class PaymentMethod(Protocol):
    def pay(self, amount: int) -> str: ...


class Card:
    def pay(self, amount: int) -> str:
        return f"approved {amount}"


class BankTransfer:
    def pay(self, amount: int) -> str:
        return f"pending {amount}"


class InstantTransfer(BankTransfer):
    def pay(self, amount: int) -> str:
        return f"arrived {amount}"


class Wallet:
    def pay(self, amount: int) -> str:
        return f"paid {amount}"


def checkout(payment: PaymentMethod, bill: int) -> str:
    return payment.pay(bill)


print(checkout(Card(), 18))
print(checkout(InstantTransfer(), 18))
print(checkout(Wallet(), 18))
# @end
