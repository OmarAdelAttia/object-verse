import java.io.IOException;
import java.util.List;
import java.util.Set;

/**
 * Runs the ticket classes of the transfer step of the inheritance lesson. They are classes of the
 * compact source file {@code Tickets.java}, so each one is made with an object of {@code Tickets}.
 *
 * <p>Two requests, with their fields separated by tabs: {@code structure} and the name of a class,
 * answered with the class that it extends, {@code null} for none, and whether it writes
 * {@code price} itself; and {@code price}, a fare and the name of a class, which sets the fare of
 * {@code Ticket}, makes a ticket of that class and asks for its price, answered with the classes
 * whose {@code price} ran, in order, and the price.
 */
public final class TicketParityRunner {
    private static final Watch WATCH = new Watch(List.of("Tickets"), Set.of("price"), false);
    private static final Object PROGRAM = WATCH.make("Tickets");

    public static void main(String[] args) throws IOException, Watch.Refused {
        Lines.serve(() -> TicketParityRunner::answer);
    }

    private static String answer(String[] request) throws Watch.Refused {
        String name = "Tickets$" + request[request.length - 1];
        if (request[0].equals("structure")) {
            return Lines.line(WATCH.base(name), !WATCH.declares(name, List.of("price")).isEmpty());
        }
        WATCH.setStatic("Tickets$Ticket", "fare", Integer.parseInt(request[1]));
        Object ticket = WATCH.make(name, PROGRAM);
        Watch.entries();
        Object price = Watch.call(ticket, "price");
        return Lines.line(Watch.entries().stream().map(Watch.Entry::owner).toList(), price);
    }
}
