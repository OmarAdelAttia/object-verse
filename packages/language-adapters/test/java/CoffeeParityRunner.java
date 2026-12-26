import java.io.IOException;
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Runs the requests of the parity test against the Java classes of the abstraction lesson, with a
 * new bean machine and a new capsule machine for each scenario. A request is a target,
 * {@code beans} or {@code capsules}, and {@code brew}, {@code fill} or {@code byHand}, separated by
 * a tab. By hand, the runner calls the steps that {@code main} gets, one after the other, as a
 * program would, and stops at the first one that the machine does not offer.
 *
 * <p>Every method of a machine that the contract does not name counts as a step, as in the Python
 * runner, and is watched, the private ones too. Each answer is whether the request was accepted,
 * the steps that were called, the one that failed included, and the water of both machines.
 *
 * <p>A request {@code contract} and the name of an interface is answered with the names of its
 * methods, in the order of the alphabet.
 */
public final class CoffeeParityRunner {
    private static final List<String> MACHINES = List.of("coffee.BeanMachine", "coffee.CapsuleMachine");
    private static final Watch WATCH = new Watch(List.of("coffee.", "Bulbs"), steps(), false);

    private final Object beans = WATCH.make("coffee.BeanMachine");
    private final Object capsules = WATCH.make("coffee.CapsuleMachine");
    private final List<String> byHand;

    private CoffeeParityRunner(List<String> byHand) {
        this.byHand = byHand;
    }

    public static void main(String[] args) throws IOException, Watch.Refused {
        List<String> byHand = args.length > 0 ? List.of(args[0].split(",")) : List.of();
        Lines.serve(() -> new CoffeeParityRunner(byHand)::answer);
    }

    private String answer(String[] request) throws Watch.Refused {
        if (request[0].equals("contract")) {
            return Lines.line(Arrays.stream(WATCH.type(request[1]).getDeclaredMethods())
                    .map(Method::getName)
                    .sorted()
                    .toList());
        }
        Object machine = request[0].equals("beans") ? beans : capsules;
        Watch.entries();
        boolean accepted = switch (request[1]) {
            case "fill" -> {
                Watch.call(machine, "fill");
                yield true;
            }
            case "brew" -> (Boolean) Watch.call(machine, "brew");
            default -> byHand(machine);
        };
        List<String> called = Watch.entries().stream().map(Watch.Entry::method).toList();
        return Lines.line(accepted, called, Watch.get(beans, "getWater"), Watch.get(capsules, "getWater"));
    }

    private boolean byHand(Object machine) {
        Object result = false;
        try {
            for (String step : byHand) result = Watch.call(machine, step);
        } catch (Watch.Refused refused) {
            return false;
        }
        return Boolean.TRUE.equals(result);
    }

    /** The methods of the machines that the interface {@code CoffeeMachine} does not name. */
    private static Set<String> steps() {
        try {
            ClassLoader classes = CoffeeParityRunner.class.getClassLoader();
            Set<String> contract = new HashSet<>();
            for (Method method : Class.forName("coffee.CoffeeMachine", false, classes).getMethods()) {
                contract.add(method.getName());
            }
            Set<String> steps = new HashSet<>();
            for (String machine : MACHINES) {
                for (Method method : Class.forName(machine, false, classes).getDeclaredMethods()) {
                    if (!method.isSynthetic() && !contract.contains(method.getName())) steps.add(method.getName());
                }
            }
            return steps;
        } catch (ClassNotFoundException missing) {
            throw new IllegalStateException(missing);
        }
    }
}
