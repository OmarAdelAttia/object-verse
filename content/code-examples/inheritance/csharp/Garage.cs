using Vehicles;

// @region snippet
var car = new Car();
var motorcycle = new Motorcycle();
var truck = new Truck();

Vehicle[] vehicles = [car, motorcycle, truck];
foreach (Vehicle vehicle in vehicles)
{
    vehicle.Accelerate();
    Console.WriteLine($"{vehicle.Wheels} {vehicle.Speed} {vehicle.Honk()}");
}
// @end
