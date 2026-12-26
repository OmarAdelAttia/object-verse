// @region snippet
interface Bulb {
    boolean light(boolean power);
}

class FilamentBulb implements Bulb {
    public boolean light(boolean power) {
        return power; // a thin wire glows while current flows
    }
}

class LedBulb implements Bulb {
    public boolean light(boolean power) {
        return power; // a chip turns the current into light
    }
}

/** Breaks the promise: it lights only at every second switch-on. */
class SmartBulb implements Bulb {
    private int switchedOn = 0;

    public boolean light(boolean power) {
        if (power) switchedOn += 1;
        return power && switchedOn % 2 == 0;
    }
}

boolean switchOn(Bulb bulb) {
    return bulb.light(true);
}

void main() {
    for (Bulb bulb : List.of(new FilamentBulb(), new LedBulb(), new SmartBulb())) {
        IO.println(switchOn(bulb));
    }
}
// @end
