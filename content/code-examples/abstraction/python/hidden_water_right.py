# @region snippet
class HonestMachine:
    """Shows its water, and says whether it could brew."""

    def __init__(self) -> None:
        self._water = 1

    @property
    def water(self) -> int:
        return self._water

    def brew(self) -> bool:
        if self._water == 0:
            return False
        self._water -= 1
        return True


machine = HonestMachine()

print(machine.brew())
print(machine.brew(), machine.water)
# @end
