import { Car, Motorcycle, Truck } from "./vehicles.js";

// @region snippet
const car = new Car();
const motorcycle = new Motorcycle();
const truck = new Truck();

for (const vehicle of [car, motorcycle, truck]) {
  vehicle.accelerate();
  console.log(vehicle.wheels, vehicle.speed, vehicle.honk());
}
// @end
