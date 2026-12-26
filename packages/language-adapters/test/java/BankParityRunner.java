import java.io.IOException;
import java.util.List;
import java.util.Set;

/**
 * Runs the requests of the parity test against the Java classes of the encapsulation lesson, with a
 * new cash box and a new account for each scenario, both opened with the amount that {@code main}
 * gets. A request is a target, {@code box} or {@code account}, an operation, {@code write},
 * {@code deposit} or {@code withdraw}, and an amount, separated by tabs.
 *
 * <p>Writing the balance sets the field {@code balance}, as a program would. The account keeps it
 * private, so the compiler refuses such a program, and the runner answers that the request was
 * refused. Each answer is whether the request was accepted, then the balance and the history of
 * the box, then those of the account, which shows them through its getters.
 */
public final class BankParityRunner {
    private static final Watch WATCH = new Watch(List.of("bank."), Set.of(), false);

    private final Object box;
    private final Object account;

    private BankParityRunner(int opening) {
        box = WATCH.make("bank.CashBox", opening);
        account = WATCH.make("bank.BankAccount", opening);
    }

    public static void main(String[] args) throws IOException, Watch.Refused {
        int opening = Integer.parseInt(args[0]);
        Lines.serve(() -> new BankParityRunner(opening)::answer);
    }

    private String answer(String[] request) throws Watch.Refused {
        Object target = request[0].equals("box") ? box : account;
        String operation = request[1];
        int amount = Integer.parseInt(request[2]);
        boolean accepted = true;
        if (operation.equals("write")) {
            try {
                Watch.setField(target, "balance", amount);
            } catch (Watch.Refused refused) {
                accepted = false;
            }
        } else if (Watch.call(target, operation, amount) instanceof Boolean answer) {
            accepted = answer;
        }
        return Lines.line(
                accepted,
                Watch.field(box, "balance"),
                Watch.field(box, "history"),
                Watch.get(account, "getBalance"),
                Watch.get(account, "getHistory"));
    }
}
