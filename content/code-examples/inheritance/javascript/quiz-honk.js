import { Car, Truck } from "./vehicles.js";

// @region snippet
for (const vehicle of [new Car(), new Truck()]) {
  console.log(vehicle.honk());
}
// @end
