from typing import Protocol

TANK = 3  # a full tank holds water for three cups


# @region contract
class CoffeeMachine(Protocol):
    """What anybody who uses a coffee machine has to know, and nothing more."""

    @property
    def water(self) -> int: ...

    def brew(self) -> bool: ...

    def fill(self) -> None: ...
# @end


# @region bean-machine
class BeanMachine:
    """Grinds fresh beans for every cup. Its steps are public."""

    def __init__(self) -> None:
        self._water = TANK

    @property
    def water(self) -> int:
        return self._water

    def fill(self) -> None:
        self._water = TANK
    # @end

    # @region bean-brew
    def brew(self) -> bool:
        self.grind()
        self.heat()
        return self.pump()
    # @end

    # @region bean-steps
    def grind(self) -> None:
        pass  # grinds beans into the filter

    def heat(self) -> None:
        pass  # heats the water

    def pump(self) -> bool:
        if self._water == 0:
            return False
        self._water -= 1  # one cup of water runs through the coffee
        return True
    # @end


# @region capsule-machine
class CapsuleMachine:
    """Pierces a capsule for every cup. Its steps are private."""

    def __init__(self) -> None:
        self._water = TANK

    @property
    def water(self) -> int:
        return self._water

    def fill(self) -> None:
        self._water = TANK
    # @end

    # @region capsule-brew
    def brew(self) -> bool:
        self._pierce()
        self._heat()
        return self._pump()
    # @end

    # @region capsule-steps
    def _pierce(self) -> None:
        pass  # pierces the capsule

    def _heat(self) -> None:
        pass  # heats the water

    def _pump(self) -> bool:
        if self._water == 0:
            return False
        self._water -= 1  # one cup of water runs through the capsule
        return True
    # @end
