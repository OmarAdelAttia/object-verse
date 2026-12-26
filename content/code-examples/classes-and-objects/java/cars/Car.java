package cars;

// @region class
public class Car {
    // @end
    // @region shared
    public static final int MAX_SPEED = 60;
    public static final int TANK_SIZE = 10;
    // @end

    // @region constructor
    public String color;
    public boolean engineOn = false;
    public int speed = 0;
    public int fuel = TANK_SIZE;

    public Car(String color) {
        this.color = color;
    }

    public Car() {
        this("red"); // a car without a color is red
    }
    // @end

    // @region start
    public boolean start() {
        if (engineOn) return false;
        engineOn = true;
        return true;
    }
    // @end

    // @region switch-off
    public boolean switchOff() {
        if (!engineOn || speed > 0) return false;
        engineOn = false;
        return true;
    }
    // @end

    // @region accelerate
    public boolean accelerate() {
        if (!engineOn || fuel == 0) return false;
        if (speed >= MAX_SPEED) return false;
        speed += 10;
        fuel -= 1;
        return true;
    }
    // @end

    // @region brake
    public boolean brake() {
        if (speed == 0) return false;
        speed = Math.max(0, speed - 10);
        return true;
    }
    // @end

    // @region repaint
    public boolean repaint(String color) {
        if (color.equals(this.color)) return false;
        this.color = color;
        return true;
    }
    // @end

    // @region refuel
    public boolean refuel() {
        if (speed > 0 || fuel == TANK_SIZE) return false;
        fuel = TANK_SIZE;
        return true;
    }
    // @end
}
