import { Car } from "./car.ts";

// @region snippet
const carA = new Car("red");
const carB = new Car("red");

carA.start();
carA.accelerate();
carA.accelerate();

console.log(carB.speed);
// @end
