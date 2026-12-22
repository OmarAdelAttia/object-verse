# @region snippet
class QuietMachine:
    """Hides its water, and says nothing when it cannot brew."""

    def __init__(self) -> None:
        self._water = 1

    def brew(self) -> None:
        if self._water > 0:
            self._water -= 1


machine = QuietMachine()

print(machine.brew())
print(machine.brew())
# @end
