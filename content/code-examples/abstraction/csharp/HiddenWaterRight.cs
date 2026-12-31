// @region snippet
var machine = new HonestMachine();

Console.WriteLine(machine.Brew());
Console.WriteLine($"{machine.Brew()} {machine.Water}");

// Shows its water, and says whether it could brew.
class HonestMachine
{
    public int Water { get; private set; } = 1;

    public bool Brew()
    {
        if (Water == 0) return false;
        Water -= 1;
        return true;
    }
}
// @end
