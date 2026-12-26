import coffee.BeanMachine;
import coffee.CapsuleMachine;
import coffee.CoffeeMachine;

// @region snippet
int cups(CoffeeMachine machine, int presses) {
    int made = 0;
    for (int press = 0; press < presses; press++) {
        if (machine.brew()) made += 1;
    }
    return made;
}

void main() {
    IO.println(cups(new BeanMachine(), 2) + " " + cups(new CapsuleMachine(), 5));
}
// @end
