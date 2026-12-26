import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Runs the requests of the parity tests against the Java classes of the polymorphism lesson. The
 * method {@code main} gets the rules of the page: the bill; the objects, each as its name, its class
 * and its starting money, such as {@code card:Card:40}, separated by commas; and the names of the
 * objects that exist before each scenario.
 *
 * <p>The requests, with their fields separated by tabs:
 *
 * <ul>
 *   <li>an object and {@code pay}: the object pays the bill through {@code Checkout.checkout}, if it
 *       exists. The answer is whether its money changed, the classes whose {@code pay} ran, what
 *       the checkout returned, or {@code null} when no {@code pay} ran, and the money of each
 *       object, {@code null} for one that does not exist.
 *   <li>an object and {@code add}: adds the object, if it does not exist yet, which is accepted.
 *       The answer has the same fields.
 *   <li>{@code structure} and a class: the class that it extends, {@code null} for none, whether it
 *       writes {@code pay} itself, and the interfaces that it names itself.
 *   <li>{@code edge}, a class and some money: a new object of the class with that money pays the
 *       bill itself. The answer is what {@code pay} returned and the money that is left.
 * </ul>
 */
public final class PaymentParityRunner {
    private static final Watch WATCH = new Watch(List.of("payments."), Set.of("pay"), false);

    private record Kind(String type, int money) {}

    private final int bill;
    private final Map<String, Kind> kinds;
    private final Map<String, Object> objects = new LinkedHashMap<>();

    private PaymentParityRunner(int bill, Map<String, Kind> kinds, List<String> opening) {
        this.bill = bill;
        this.kinds = kinds;
        for (String name : kinds.keySet()) objects.put(name, null);
        for (String name : opening) objects.put(name, create(name));
    }

    public static void main(String[] args) throws IOException, Watch.Refused {
        int bill = Integer.parseInt(args[0]);
        Map<String, Kind> kinds = new LinkedHashMap<>();
        for (String object : args[1].split(",")) {
            String[] parts = object.split(":");
            kinds.put(parts[0], new Kind(parts[1], Integer.parseInt(parts[2])));
        }
        List<String> opening = List.of(args[2].split(","));
        Lines.serve(() -> new PaymentParityRunner(bill, kinds, opening)::answer);
    }

    private String answer(String[] request) {
        switch (request[0]) {
            case "structure" -> {
                String name = "payments." + request[1];
                return Lines.line(WATCH.base(name), !WATCH.declares(name, List.of("pay")).isEmpty(), WATCH.interfaces(name));
            }
            case "edge" -> {
                Object payment = WATCH.make("payments." + request[1], Integer.parseInt(request[2]));
                return Lines.line(Watch.get(payment, "pay", bill), Watch.get(payment, "getMoney"));
            }
            default -> {
                return step(request[0], request[1]);
            }
        }
    }

    private String step(String target, String type) {
        Watch.entries();
        Object payment = objects.get(target);
        boolean accepted = false;
        Object returned = null;
        if (type.equals("add")) {
            if (payment == null) {
                objects.put(target, create(target));
                accepted = true;
            }
        } else if (payment != null) {
            Object before = Watch.get(payment, "getMoney");
            returned = WATCH.callStatic("payments.Checkout", "checkout", payment, bill);
            accepted = !Watch.get(payment, "getMoney").equals(before);
        }
        List<String> ran = Watch.entries().stream().map(Watch.Entry::owner).toList();
        List<Object> money = new ArrayList<>();
        for (Object object : objects.values()) money.add(object == null ? null : Watch.get(object, "getMoney"));
        return Lines.line(accepted, ran, returned, Lines.text(money));
    }

    private Object create(String name) {
        Kind kind = kinds.get(name);
        return WATCH.make("payments." + kind.type(), kind.money());
    }
}
