using Vehicles;

// @region snippet
Vehicle[] vehicles = [new Car(), new Truck()];
foreach (Vehicle vehicle in vehicles)
{
    Console.WriteLine(vehicle.Honk());
}
// @end
