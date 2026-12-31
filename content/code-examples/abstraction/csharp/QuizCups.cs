using Coffee;

// @region snippet
static int Cups(ICoffeeMachine machine, int presses)
{
    int made = 0;
    for (int press = 0; press < presses; press++)
    {
        if (machine.Brew()) made += 1;
    }
    return made;
}

Console.WriteLine($"{Cups(new BeanMachine(), 2)} {Cups(new CapsuleMachine(), 5)}");
// @end
