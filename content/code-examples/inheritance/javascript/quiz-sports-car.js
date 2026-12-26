import { Car } from "./vehicles.js";

// @region snippet
class SportsCar extends Car {
  accelerate() {
    super.accelerate();
    super.accelerate();
  }
}

const sportsCar = new SportsCar();
sportsCar.accelerate();
console.log(sportsCar.wheels, sportsCar.speed);
// @end
