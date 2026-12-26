package vehicles;

// @region motorcycle
/** A motorcycle is a vehicle with two wheels that gains speed faster. */
public class Motorcycle extends Vehicle {
    public Motorcycle() {
        super(2);
    }
    // @end

    // @region motorcycle-accelerate
    @Override
    public void accelerate() {
        speedUp(20); // replaces accelerate of Vehicle
    }
    // @end
}
