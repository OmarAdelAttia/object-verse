import { Car } from "./vehicles.ts";

// @region snippet
class SportsCar extends Car {
  override accelerate(): void {
    super.accelerate();
    super.accelerate();
  }
}

const sportsCar = new SportsCar();
sportsCar.accelerate();
console.log(sportsCar.wheels, sportsCar.speed);
// @end
