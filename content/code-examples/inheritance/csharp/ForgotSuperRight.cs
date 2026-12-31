using Vehicles;

// @region snippet
var bus = new Bus();
Console.WriteLine(bus.Seats);
Console.WriteLine(bus.Speed);

class Bus : Vehicle
{
    public int Seats { get; }

    public Bus() : base(6) // first the part of Vehicle: wheels and speed
    {
        Seats = 40;
    }
}
// @end
