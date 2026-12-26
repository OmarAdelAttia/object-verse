// @region snippet
static final List<String> noTrips = new ArrayList<>();

class Car {
    List<String> trips = noTrips; // one list, shared by every car

    void driveTo(String place) {
        trips.add(place);
    }
}

void main() {
    Car carA = new Car();
    Car carB = new Car();
    carA.driveTo("Cairo");
    IO.println(carB.trips);
}
// @end
