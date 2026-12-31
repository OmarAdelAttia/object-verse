namespace Vehicles;

// @region truck
// A truck is a vehicle with six wheels and a cargo bed.
public class Truck : Vehicle
{
    public const int Capacity = 3; // crates

    private int _cargo;

    public Truck() : base(6)
    {
        _cargo = 0;
    }

    public int Cargo => _cargo;
    // @end

    // @region truck-honk
    public override string Honk()
    {
        return base.Honk() + " toot"; // the horn of every vehicle, then an air horn
    }
    // @end

    // @region truck-load
    public bool Load()
    {
        if (_cargo == Capacity) return false;
        _cargo += 1;
        return true;
    }
    // @end
}
