import vehicles.Car;
import vehicles.Motorcycle;
import vehicles.Truck;
import vehicles.Vehicle;

// @region snippet
void main() {
    Car car = new Car();
    Motorcycle motorcycle = new Motorcycle();
    Truck truck = new Truck();

    for (Vehicle vehicle : List.of(car, motorcycle, truck)) {
        vehicle.accelerate();
        IO.println(vehicle.getWheels() + " " + vehicle.getSpeed() + " " + vehicle.honk());
    }
}
// @end
