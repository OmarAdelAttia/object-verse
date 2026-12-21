import { Car } from "./car.ts";

// @region snippet
const carA = new Car("red");
const sameCar = carA;

sameCar.repaint("blue");

console.log(carA.color);
// @end
