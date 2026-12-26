package coffee;

// @region bean-machine
/** Grinds fresh beans for every cup. Its steps are public. */
public class BeanMachine implements CoffeeMachine {
    private static final int TANK = 3; // a full tank holds water for three cups
    private int water = TANK;

    public int getWater() {
        return water;
    }

    public void fill() {
        water = TANK;
    }
    // @end

    // @region bean-brew
    public boolean brew() {
        grind();
        heat();
        return pump();
    }
    // @end

    // @region bean-steps
    public void grind() {
        // grinds beans into the filter
    }

    public void heat() {
        // heats the water
    }

    public boolean pump() {
        if (water == 0) return false;
        water -= 1; // one cup of water runs through the coffee
        return true;
    }
    // @end
}
