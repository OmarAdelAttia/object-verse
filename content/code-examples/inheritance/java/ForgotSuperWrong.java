import vehicles.Vehicle;

// @region snippet
class Bus extends Vehicle {
    final int seats = 40;

    Bus() {} // without super(6), Java calls super(), and Vehicle has no such constructor
}

void main() {
    Bus bus = new Bus();
    IO.println(bus.seats);
}
// @end
