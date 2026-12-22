TOP_SPEED = 60  # km/h: no vehicle of the lesson drives faster


# @region vehicle
class Vehicle:
    """What every vehicle of the family has and does."""

    def __init__(self, wheels: int) -> None:
        self._wheels = wheels
        self._speed = 0

    @property
    def wheels(self) -> int:
        return self._wheels

    @property
    def speed(self) -> int:
        return self._speed
    # @end

    # @region vehicle-speed
    def accelerate(self) -> None:
        self._speed_up(10)

    def brake(self) -> None:
        self._speed = 0

    def _speed_up(self, by: int) -> None:
        """For the subclasses too: faster by some km/h, but never above the top speed."""
        self._speed = min(self._speed + by, TOP_SPEED)
    # @end

    # @region vehicle-honk
    def honk(self) -> str:
        return "beep"
    # @end


# @region car
class Car(Vehicle):
    """A car is a vehicle with four wheels. It writes no method of its own."""

    def __init__(self) -> None:
        super().__init__(4)
# @end


# @region motorcycle
class Motorcycle(Vehicle):
    """A motorcycle is a vehicle with two wheels that gains speed faster."""

    def __init__(self) -> None:
        super().__init__(2)
    # @end

    # @region motorcycle-accelerate
    def accelerate(self) -> None:
        self._speed_up(20)  # replaces accelerate of Vehicle
    # @end


# @region truck
class Truck(Vehicle):
    """A truck is a vehicle with six wheels and a cargo bed."""

    CAPACITY = 3  # crates

    def __init__(self) -> None:
        super().__init__(6)
        self._cargo = 0

    @property
    def cargo(self) -> int:
        return self._cargo
    # @end

    # @region truck-honk
    def honk(self) -> str:
        return super().honk() + " toot"  # the horn of every vehicle, then an air horn
    # @end

    # @region truck-load
    def load(self) -> bool:
        if self._cargo == Truck.CAPACITY:
            return False
        self._cargo += 1
        return True
    # @end
