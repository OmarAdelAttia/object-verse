using Cars;

// @region snippet
var carA = new Car("red");
var carB = new Car("red");

carA.Start();
carA.Accelerate();

Console.WriteLine(carA.Speed);
Console.WriteLine(carB.Speed);
Console.WriteLine(carA == carB);
// @end
