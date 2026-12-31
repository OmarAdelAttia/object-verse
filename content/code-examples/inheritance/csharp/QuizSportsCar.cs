using Vehicles;

// @region snippet
var sportsCar = new SportsCar();
sportsCar.Accelerate();
Console.WriteLine($"{sportsCar.Wheels} {sportsCar.Speed}");

class SportsCar : Car
{
    public override void Accelerate()
    {
        base.Accelerate();
        base.Accelerate();
    }
}
// @end
