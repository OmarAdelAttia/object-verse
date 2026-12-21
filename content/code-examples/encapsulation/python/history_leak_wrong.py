# @region snippet
class BankAccount:
    def __init__(self, opening_balance):
        self._balance = opening_balance
        self._history = [opening_balance]

    @property
    def balance(self):
        return self._balance

    @property
    def history(self):
        return self._history  # the list itself


account = BankAccount(100)
account.history.append(1000)

print(account.balance)
print(account.history)
# @end
