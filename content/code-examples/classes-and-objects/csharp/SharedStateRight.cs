// @region snippet
var carA = new Car();
var carB = new Car();
carA.DriveTo("Cairo");
Console.WriteLine($"[{string.Join(", ", carB.Trips)}]");

class Car
{
    public List<string> Trips { get; } = []; // a new list for each car

    public void DriveTo(string place)
    {
        Trips.Add(place);
    }
}
// @end
