import coffee.CapsuleMachine;

// @region snippet
void main() {
    CapsuleMachine capsules = new CapsuleMachine();

    capsules.grind(); // CapsuleMachine offers no method grind

    IO.println(capsules.getWater());
}
// @end
