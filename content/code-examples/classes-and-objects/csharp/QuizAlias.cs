using Cars;

// @region snippet
var carA = new Car("red");
Car sameCar = carA;

sameCar.Repaint("blue");

Console.WriteLine(carA.Color);
// @end
