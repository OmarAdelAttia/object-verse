import { Car } from "./car.ts";

// @region snippet
const carA = new Car("red");
const carB = new Car("red");

carA.start();
carA.accelerate();

console.log(carA.speed);
console.log(carB.speed);
console.log(carA === carB);
// @end
