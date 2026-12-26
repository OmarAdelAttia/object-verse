import { Vehicle } from "./vehicles.js";

// @region snippet
class Bus extends Vehicle {
  seats = 40;

  constructor() {} // the constructor of Vehicle never runs
}

try {
  const bus = new Bus();
  console.log(bus.seats);
} catch (error) {
  if (error instanceof ReferenceError) console.log("ReferenceError");
}
// @end
