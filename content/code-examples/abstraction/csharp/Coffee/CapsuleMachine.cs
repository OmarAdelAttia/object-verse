namespace Coffee;

// @region capsule-machine
// Pierces a capsule for every cup. Its steps are private.
public class CapsuleMachine : ICoffeeMachine
{
    private const int Tank = 3; // a full tank holds water for three cups

    public int Water { get; private set; } = Tank;

    public void Fill()
    {
        Water = Tank;
    }
    // @end

    // @region capsule-brew
    public bool Brew()
    {
        Pierce();
        Heat();
        return Pump();
    }
    // @end

    // @region capsule-steps
    private void Pierce()
    {
        // pierces the capsule
    }

    private void Heat()
    {
        // heats the water
    }

    private bool Pump()
    {
        if (Water == 0) return false;
        Water -= 1; // one cup of water runs through the capsule
        return true;
    }
    // @end
}
