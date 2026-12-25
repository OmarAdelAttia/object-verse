import math
from typing import Protocol

NOTE = 10  # cash is handed over in notes of 10


# @region contract
class PaymentMethod(Protocol):
    """What the checkout knows about every way to pay, and nothing more."""

    def pay(self, amount: int) -> str: ...
# @end


# @region checkout
def checkout(payment: PaymentMethod, bill: int) -> str:
    """Asks whatever it gets to pay. It never asks what kind of payment that is."""
    return payment.pay(bill)
# @end


# @region card
class Card:
    """Pays from a bank account, if the bank agrees."""

    def __init__(self, money: int) -> None:
        self._money = money

    @property
    def money(self) -> int:
        return self._money
    # @end

    # @region card-pay
    def pay(self, amount: int) -> str:
        if amount > self._money:
            return "declined"
        self._money -= amount
        return "approved"
    # @end


# @region cash
class Cash:
    """Notes and coins in a purse."""

    def __init__(self, money: int) -> None:
        self._money = money

    @property
    def money(self) -> int:
        return self._money
    # @end

    # @region cash-pay
    def pay(self, amount: int) -> str:
        if amount > self._money:
            return "not enough cash"
        handed = min(math.ceil(amount / NOTE) * NOTE, self._money)
        self._money -= amount  # the change comes back into the purse
        return f"handed {handed}, change {handed - amount}"
    # @end


# @region wallet
class Wallet:
    """Money on a phone, which pays when the checkout scans its code."""

    def __init__(self, money: int) -> None:
        self._money = money

    @property
    def money(self) -> int:
        return self._money
    # @end

    # @region wallet-pay
    def pay(self, amount: int) -> str:
        if amount > self._money:
            return "top up first"
        self._money -= amount
        return "paid by phone"
    # @end


# @region transfer
class BankTransfer:
    """Sends money from a bank account. The shop receives it the next day."""

    def __init__(self, money: int) -> None:
        self._money = money

    @property
    def money(self) -> int:
        return self._money

    def _send(self, amount: int) -> bool:
        if amount > self._money:
            return False
        self._money -= amount
        return True
    # @end

    # @region transfer-pay
    def pay(self, amount: int) -> str:
        return "pending" if self._send(amount) else "refused"
    # @end


# @region instant
class InstantTransfer(BankTransfer):
    """A bank transfer that arrives at once."""
    # @end

    # @region instant-pay
    def pay(self, amount: int) -> str:
        return "arrived" if self._send(amount) else "refused"
    # @end
