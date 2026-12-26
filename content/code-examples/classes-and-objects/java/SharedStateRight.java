// @region snippet
class Car {
    List<String> trips = new ArrayList<>(); // a new list for each car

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
