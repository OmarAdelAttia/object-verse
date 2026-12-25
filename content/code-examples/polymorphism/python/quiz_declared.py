# @region snippet
class BankTransfer:
    def pay(self, amount: int) -> str:
        return f"pending {amount}"


class InstantTransfer(BankTransfer):
    def pay(self, amount: int) -> str:
        return f"arrived {amount}"


transfer: BankTransfer = InstantTransfer()
print(transfer.pay(18))
# @end
