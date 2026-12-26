import java.io.IOException;
import java.util.List;
import java.util.Set;

/**
 * Runs the requests of the parity test against the Java car of the lesson Classes and objects, one
 * car for each scenario. A request is a method of the car, or {@code repaint} and a color after a
 * tab. Each answer is what the method returned, then the color, whether the engine is on, the speed
 * and the fuel, which the fields of the car hold.
 */
public final class CarParityRunner {
    private static final Watch WATCH = new Watch(List.of("cars."), Set.of(), false);

    private final Object car = WATCH.make("cars.Car");

    public static void main(String[] args) throws IOException, Watch.Refused {
        Lines.serve(() -> new CarParityRunner()::answer);
    }

    private String answer(String[] request) throws Watch.Refused {
        Object accepted = request.length > 1 ? Watch.call(car, request[0], request[1]) : Watch.call(car, request[0]);
        return Lines.line(accepted, field("color"), field("engineOn"), field("speed"), field("fuel"));
    }

    private Object field(String name) {
        return Watch.field(car, name);
    }
}
