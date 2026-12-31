using Vehicles;

// @region snippet
var bus = new Bus();
Console.WriteLine(bus.Seats);

class Bus : Vehicle
{
    public int Seats { get; } = 40;

    // without : base(6), C# calls base(), and Vehicle has no such constructor
    public Bus()
    {
    }
}
// @end
