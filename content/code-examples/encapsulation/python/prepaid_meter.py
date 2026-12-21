# @region snippet
class PrepaidMeter:
    def __init__(self, credit):
        self._credit = credit
        self._paid = credit
        self._used = 0

    @property
    def credit(self):
        return self._credit

    @property
    def paid(self):
        return self._paid

    @property
    def used(self):
        return self._used

    def top_up(self, amount):
        if amount <= 0:
            return False
        self._paid += amount
        self._credit += amount
        return True

    def use(self, amount):
        if amount <= 0 or amount > self._credit:
            return False
        self._used += amount
        self._credit -= amount
        return True


meter = PrepaidMeter(20)

print(meter.use(25))
print(meter.top_up(10))
print(meter.use(25))
print(meter.credit, meter.paid - meter.used)
# @end
