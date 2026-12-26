import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Runs the requests of the parity test against the Java classes of the inheritance lesson. A request
 * is a target, {@code car}, {@code motorcycle} or {@code truck}, and {@code build} or one of the
 * methods {@code accelerate}, {@code brake}, {@code honk} and {@code load}, separated by a tab.
 *
 * <p>Each answer has these fields: whether the request was accepted; the classes whose methods ran,
 * in the order in which they started; for a new vehicle, each constructor in the order in which it
 * returned, with the fields that it set, such as {@code Vehicle:wheels,speed Truck:cargo}; what
 * {@code honk} returned; and the car, the motorcycle and the truck, each as its wheels and speed,
 * with the cargo of the truck.
 *
 * <p>A request {@code declares}, the name of a class and a list of methods is answered with the
 * methods of the list that the class writes itself.
 */
public final class VehicleParityRunner {
    private static final Watch WATCH =
            new Watch(List.of("vehicles."), Set.of("accelerate", "brake", "honk", "load"), true);
    private static final Map<String, String> CLASS_OF =
            Map.of("car", "vehicles.Car", "motorcycle", "vehicles.Motorcycle", "truck", "vehicles.Truck");
    private static final List<String> TARGETS = List.of("car", "motorcycle", "truck");

    private final Map<String, Object> vehicles = new HashMap<>();

    public static void main(String[] args) throws IOException, Watch.Refused {
        Lines.serve(() -> new VehicleParityRunner()::answer);
    }

    private String answer(String[] request) {
        if (request[0].equals("declares")) {
            return Lines.line(WATCH.declares("vehicles." + request[1], List.of(request[2].split(","))));
        }
        String target = request[0];
        String operation = request[1];
        Watch.entries();
        Watch.parts();
        boolean accepted = true;
        String built = null;
        String said = null;
        if (operation.equals("build")) {
            vehicles.put(target, WATCH.make(CLASS_OF.get(target)));
            built = String.join(" ", Watch.parts());
        } else {
            try {
                Object result = Watch.call(vehicles.get(target), operation);
                if (operation.equals("honk")) said = (String) result;
                else if (operation.equals("load")) accepted = (Boolean) result;
            } catch (Watch.Refused refused) {
                accepted = false;
            }
        }
        List<String> ran = Watch.entries().stream().map(Watch.Entry::owner).toList();
        List<Object> fields = new ArrayList<>(List.of(accepted, ran));
        fields.add(built);
        fields.add(said);
        for (String name : TARGETS) fields.add(snapshot(vehicles.get(name)));
        return Lines.line(fields.toArray());
    }

    private static String snapshot(Object vehicle) {
        if (vehicle == null) return null;
        List<Object> state = new ArrayList<>(List.of(Watch.get(vehicle, "getWheels"), Watch.get(vehicle, "getSpeed")));
        if (Watch.simpleName(vehicle.getClass().getName()).equals("Truck")) state.add(Watch.get(vehicle, "getCargo"));
        return Lines.text(state);
    }
}
