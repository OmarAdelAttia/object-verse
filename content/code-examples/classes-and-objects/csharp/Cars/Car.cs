namespace Cars;

// @region class
public class Car
{
    // @end
    // @region shared
    public const int MaxSpeed = 60;
    public const int TankSize = 10;
    // @end

    // @region constructor
    public string Color { get; set; }
    public bool EngineOn { get; set; } = false;
    public int Speed { get; set; } = 0;
    public int Fuel { get; set; } = TankSize;

    public Car(string color)
    {
        Color = color;
    }

    public Car() : this("red") // a car without a color is red
    {
    }
    // @end

    // @region start
    public bool Start()
    {
        if (EngineOn) return false;
        EngineOn = true;
        return true;
    }
    // @end

    // @region switch-off
    public bool SwitchOff()
    {
        if (!EngineOn || Speed > 0) return false;
        EngineOn = false;
        return true;
    }
    // @end

    // @region accelerate
    public bool Accelerate()
    {
        if (!EngineOn || Fuel == 0) return false;
        if (Speed >= MaxSpeed) return false;
        Speed += 10;
        Fuel -= 1;
        return true;
    }
    // @end

    // @region brake
    public bool Brake()
    {
        if (Speed == 0) return false;
        Speed = Math.Max(0, Speed - 10);
        return true;
    }
    // @end

    // @region repaint
    public bool Repaint(string color)
    {
        if (color == Color) return false;
        Color = color;
        return true;
    }
    // @end

    // @region refuel
    public bool Refuel()
    {
        if (Speed > 0 || Fuel == TankSize) return false;
        Fuel = TankSize;
        return true;
    }
    // @end
}
