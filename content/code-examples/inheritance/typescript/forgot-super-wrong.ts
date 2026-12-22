import { Vehicle } from "./vehicles.ts";

// @region snippet
class Bus extends Vehicle {
  readonly seats = 40;

  // @ts-expect-error TS2377: the constructor of a subclass must call super
  constructor() {} // the constructor of Vehicle never runs
}

try {
  const bus = new Bus();
  console.log(bus.seats);
} catch (error) {
  if (error instanceof ReferenceError) console.log("ReferenceError");
}
// @end
