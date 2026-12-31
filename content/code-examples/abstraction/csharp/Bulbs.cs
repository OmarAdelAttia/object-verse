// @region snippet
static bool SwitchOn(IBulb bulb)
{
    return bulb.Light(true);
}

IBulb[] bulbs = [new FilamentBulb(), new LedBulb(), new SmartBulb()];
foreach (IBulb bulb in bulbs)
{
    Console.WriteLine(SwitchOn(bulb));
}

interface IBulb
{
    bool Light(bool power);
}

class FilamentBulb : IBulb
{
    public bool Light(bool power)
    {
        return power; // a thin wire glows while current flows
    }
}

class LedBulb : IBulb
{
    public bool Light(bool power)
    {
        return power; // a chip turns the current into light
    }
}

// Breaks the promise: it lights only at every second switch-on.
class SmartBulb : IBulb
{
    private int _switchedOn = 0;

    public bool Light(bool power)
    {
        if (power) _switchedOn += 1;
        return power && _switchedOn % 2 == 0;
    }
}
// @end
