from coffee import CapsuleMachine

# @region snippet
capsules = CapsuleMachine()

try:
    capsules.grind()
except AttributeError:
    print("AttributeError")

print(capsules.water)
# @end
