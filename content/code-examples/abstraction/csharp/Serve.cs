using Coffee;

// @region snippet
// Knows only the contract, so it works with every coffee machine.
static bool Serve(ICoffeeMachine machine)
{
    if (machine.Water == 0) machine.Fill();
    return machine.Brew();
}

var beans = new BeanMachine();
var capsules = new CapsuleMachine();
for (int cup = 0; cup < 3; cup++) beans.Brew();

Console.WriteLine($"{beans.Brew()} {beans.Water}");
Console.WriteLine($"{Serve(beans)} {beans.Water}");
Console.WriteLine($"{Serve(capsules)} {capsules.Water}");
// @end
