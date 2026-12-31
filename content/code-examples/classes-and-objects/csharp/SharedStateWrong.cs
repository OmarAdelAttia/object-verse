// @region snippet
var carA = new Car();
var carB = new Car();
carA.DriveTo("Cairo");
Console.WriteLine($"[{string.Join(", ", carB.Trips)}]");

class Car
{
    private static readonly List<string> s_noTrips = [];

    public List<string> Trips { get; } = s_noTrips; // one list, shared by every car

    public void DriveTo(string place)
    {
        Trips.Add(place);
    }
}
// @end
