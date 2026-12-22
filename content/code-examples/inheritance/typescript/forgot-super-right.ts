import { Vehicle } from "./vehicles.ts";

// @region snippet
class Bus extends Vehicle {
  readonly seats: number;

  constructor() {
    super(6); // first the part of Vehicle: wheels and speed
    this.seats = 40;
  }
}

const bus = new Bus();
console.log(bus.seats);
console.log(bus.speed);
// @end
