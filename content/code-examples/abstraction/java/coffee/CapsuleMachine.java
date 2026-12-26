package coffee;

// @region capsule-machine
/** Pierces a capsule for every cup. Its steps are private. */
public class CapsuleMachine implements CoffeeMachine {
    private static final int TANK = 3; // a full tank holds water for three cups
    private int water = TANK;

    public int getWater() {
        return water;
    }

    public void fill() {
        water = TANK;
    }
    // @end

    // @region capsule-brew
    public boolean brew() {
        pierce();
        heat();
        return pump();
    }
    // @end

    // @region capsule-steps
    private void pierce() {
        // pierces the capsule
    }

    private void heat() {
        // heats the water
    }

    private boolean pump() {
        if (water == 0) return false;
        water -= 1; // one cup of water runs through the capsule
        return true;
    }
    // @end
}
