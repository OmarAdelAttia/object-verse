# @region cash-box
class CashBox:
    """Open data: any code can change the balance and the history."""

    def __init__(self, balance):
        self.balance = balance
        self.history = [balance]

    def deposit(self, amount):
        self.balance += amount
        self.history.append(amount)

    def withdraw(self, amount):
        self.balance -= amount
        self.history.append(-amount)
# @end


# @region account
class BankAccount:
    """Guarded data: the balance changes only through checked methods."""

    LIMIT = 500  # the most that one withdrawal may take
    # @end

    # @region constructor
    def __init__(self, opening_balance):
        if opening_balance < 0:
            raise ValueError("an account cannot open below zero")
        self._balance = opening_balance
        self._history = [opening_balance]
    # @end

    # @region balance
    @property
    def balance(self):
        return self._balance
    # @end

    # @region deposit
    def deposit(self, amount):
        if amount <= 0:
            return False
        self._balance += amount
        self._history.append(amount)
        return True
    # @end

    # @region withdraw
    def withdraw(self, amount):
        if amount <= 0 or amount > BankAccount.LIMIT:
            return False
        if amount > self._balance:
            return False
        self._balance -= amount
        self._history.append(-amount)
        return True
    # @end

    # @region history
    @property
    def history(self):
        return list(self._history)  # a copy: changing it changes nothing here
    # @end
