# @region snippet
from typing import Protocol


class Bulb(Protocol):
    def light(self, power: bool) -> bool: ...


class FilamentBulb:
    def light(self, power: bool) -> bool:
        return power  # a thin wire glows while current flows


class LedBulb:
    def light(self, power: bool) -> bool:
        return power  # a chip turns the current into light


class SmartBulb:
    """Breaks the promise: it lights only at every second switch-on."""

    def __init__(self) -> None:
        self._switched_on = 0

    def light(self, power: bool) -> bool:
        if power:
            self._switched_on += 1
        return power and self._switched_on % 2 == 0


def switch_on(bulb: Bulb) -> bool:
    return bulb.light(True)


for bulb in [FilamentBulb(), LedBulb(), SmartBulb()]:
    print(switch_on(bulb))
# @end
