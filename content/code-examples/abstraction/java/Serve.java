import coffee.BeanMachine;
import coffee.CapsuleMachine;
import coffee.CoffeeMachine;

// @region snippet
/** Knows only the contract, so it works with every coffee machine. */
boolean serve(CoffeeMachine machine) {
    if (machine.getWater() == 0) machine.fill();
    return machine.brew();
}

void main() {
    BeanMachine beans = new BeanMachine();
    CapsuleMachine capsules = new CapsuleMachine();
    for (int cup = 0; cup < 3; cup++) beans.brew();

    IO.println(beans.brew() + " " + beans.getWater());
    IO.println(serve(beans) + " " + beans.getWater());
    IO.println(serve(capsules) + " " + capsules.getWater());
}
// @end
