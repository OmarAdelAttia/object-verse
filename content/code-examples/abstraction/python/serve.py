from coffee import BeanMachine, CapsuleMachine, CoffeeMachine

# @region snippet
def serve(machine: CoffeeMachine) -> bool:
    """Knows only the contract, so it works with every coffee machine."""
    if machine.water == 0:
        machine.fill()
    return machine.brew()


beans = BeanMachine()
capsules = CapsuleMachine()
for _ in range(3):
    beans.brew()

print(beans.brew(), beans.water)
print(serve(beans), beans.water)
print(serve(capsules), capsules.water)
# @end
