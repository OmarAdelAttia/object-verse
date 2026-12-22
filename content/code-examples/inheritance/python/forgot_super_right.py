from vehicles import Vehicle


# @region snippet
class Bus(Vehicle):
    def __init__(self) -> None:
        super().__init__(6)  # first the part of Vehicle: wheels and speed
        self.seats = 40


bus = Bus()
print(bus.seats)
print(bus.speed)
# @end
