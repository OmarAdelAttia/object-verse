import vehicles.Vehicle;

// @region snippet
class Bus extends Vehicle {
    final int seats;

    Bus() {
        super(6); // first the part of Vehicle: wheels and speed
        seats = 40;
    }
}

void main() {
    Bus bus = new Bus();
    IO.println(bus.seats);
    IO.println(bus.getSpeed());
}
// @end
