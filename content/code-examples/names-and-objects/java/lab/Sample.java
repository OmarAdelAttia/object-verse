package lab;

import java.util.ArrayList;
import java.util.List;

// @region sample
/** A sample in a jar. It keeps a list of its own with the readings measured on it. */
public class Sample {
    public final List<Integer> readings;

    public Sample(List<Integer> readings) {
        this.readings = new ArrayList<>(readings);
    }

    public Sample() {
        this(List.of());
    }
    // @end

    // @region add
    public void add(int reading) {
        readings.add(reading);
    }
    // @end
}
