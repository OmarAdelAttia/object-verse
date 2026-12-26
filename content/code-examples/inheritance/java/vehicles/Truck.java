package vehicles;

// @region truck
/** A truck is a vehicle with six wheels and a cargo bed. */
public class Truck extends Vehicle {
    public static final int CAPACITY = 3; // crates
    private int cargo;

    public Truck() {
        super(6);
        cargo = 0;
    }

    public int getCargo() {
        return cargo;
    }
    // @end

    // @region truck-honk
    @Override
    public String honk() {
        return super.honk() + " toot"; // the horn of every vehicle, then an air horn
    }
    // @end

    // @region truck-load
    public boolean load() {
        if (cargo == CAPACITY) return false;
        cargo += 1;
        return true;
    }
    // @end
}
