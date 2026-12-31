using Cars;

// @region snippet
var carA = new Car("red");
var carB = new Car("red");

carA.Start();
carA.Accelerate();
carA.Accelerate();

Console.WriteLine(carB.Speed);
// @end
