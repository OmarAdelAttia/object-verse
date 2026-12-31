namespace Vehicles;

// @region motorcycle
// A motorcycle is a vehicle with two wheels that gains speed faster.
public class Motorcycle : Vehicle
{
    public Motorcycle() : base(2)
    {
    }
    // @end

    // @region motorcycle-accelerate
    public override void Accelerate()
    {
        SpeedUp(20); // replaces Accelerate of Vehicle
    }
    // @end
}
