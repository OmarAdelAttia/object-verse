package vehicles;

// @region vehicle
/** What every vehicle of the family has and does. */
public class Vehicle {
    private static final int TOP_SPEED = 60; // km/h: no vehicle of the lesson drives faster

    private final int wheels;
    private int speed;

    public Vehicle(int wheels) {
        this.wheels = wheels;
        speed = 0;
    }

    public int getWheels() {
        return wheels;
    }

    public int getSpeed() {
        return speed;
    }
    // @end

    // @region vehicle-speed
    public void accelerate() {
        speedUp(10);
    }

    public void brake() {
        speed = 0;
    }

    /** For the subclasses too: faster by some km/h, but never above the top speed. */
    protected void speedUp(int by) {
        speed = Math.min(speed + by, TOP_SPEED);
    }
    // @end

    // @region vehicle-honk
    public String honk() {
        return "beep";
    }
    // @end
}
