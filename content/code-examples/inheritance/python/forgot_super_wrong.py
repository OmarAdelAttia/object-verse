from vehicles import Vehicle


# @region snippet
class Bus(Vehicle):
    def __init__(self) -> None:
        self.seats = 40  # the constructor of Vehicle never runs


bus = Bus()
print(bus.seats)

try:
    print(bus.speed)
except AttributeError:
    print("AttributeError")
# @end
