// @region snippet
/** Shows its water, and says whether it could brew. */
class HonestMachine {
    private int water = 1;

    int getWater() {
        return water;
    }

    boolean brew() {
        if (water == 0) return false;
        water -= 1;
        return true;
    }
}

void main() {
    HonestMachine machine = new HonestMachine();

    IO.println(machine.brew());
    IO.println(machine.brew() + " " + machine.getWater());
}
// @end
