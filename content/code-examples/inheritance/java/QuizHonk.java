import vehicles.Car;
import vehicles.Truck;
import vehicles.Vehicle;

// @region snippet
void main() {
    for (Vehicle vehicle : List.of(new Car(), new Truck())) {
        IO.println(vehicle.honk());
    }
}
// @end
