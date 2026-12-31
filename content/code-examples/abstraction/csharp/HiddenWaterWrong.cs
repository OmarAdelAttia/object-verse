// @region snippet
var machine = new QuietMachine();

machine.Brew();
Console.WriteLine("brewed?"); // Brew answers nothing, and the water is hidden
machine.Brew();
Console.WriteLine("brewed?");

// Hides its water, and says nothing when it cannot brew.
class QuietMachine
{
    private int _water = 1;

    public void Brew()
    {
        if (_water > 0) _water -= 1;
    }
}
// @end
