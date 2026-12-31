namespace Vehicles;

// @region vehicle
// What every vehicle of the family has and does.
public class Vehicle
{
    private const int TopSpeed = 60; // km/h: no vehicle of the lesson drives faster

    private readonly int _wheels;
    private int _speed;

    public Vehicle(int wheels)
    {
        _wheels = wheels;
        _speed = 0;
    }

    public int Wheels => _wheels;

    public int Speed => _speed;
    // @end

    // @region vehicle-speed
    public virtual void Accelerate()
    {
        SpeedUp(10);
    }

    public void Brake()
    {
        _speed = 0;
    }

    // For the subclasses too: faster by some km/h, but never above the top speed.
    protected void SpeedUp(int by)
    {
        _speed = Math.Min(_speed + by, TopSpeed);
    }
    // @end

    // @region vehicle-honk
    public virtual string Honk()
    {
        return "beep";
    }
    // @end
}
