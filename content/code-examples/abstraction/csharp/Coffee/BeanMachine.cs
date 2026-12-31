namespace Coffee;

// @region bean-machine
// Grinds fresh beans for every cup. Its steps are public.
public class BeanMachine : ICoffeeMachine
{
    private const int Tank = 3; // a full tank holds water for three cups

    public int Water { get; private set; } = Tank;

    public void Fill()
    {
        Water = Tank;
    }
    // @end

    // @region bean-brew
    public bool Brew()
    {
        Grind();
        Heat();
        return Pump();
    }
    // @end

    // @region bean-steps
    public void Grind()
    {
        // grinds beans into the filter
    }

    public void Heat()
    {
        // heats the water
    }

    public bool Pump()
    {
        if (Water == 0) return false;
        Water -= 1; // one cup of water runs through the coffee
        return true;
    }
    // @end
}
