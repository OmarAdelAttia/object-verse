from coffee import BeanMachine, CapsuleMachine, CoffeeMachine

# @region snippet
def cups(machine: CoffeeMachine, presses: int) -> int:
    made = 0
    for _ in range(presses):
        if machine.brew():
            made += 1
    return made


print(cups(BeanMachine(), 2), cups(CapsuleMachine(), 5))
# @end
