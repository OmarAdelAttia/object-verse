import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Collection;
import java.util.function.Supplier;
import java.util.stream.Collectors;

/**
 * How a parity test talks to a runner. The test writes one request per line, with a line {@code ---}
 * before each scenario, and reads one line back for each request. The standard library of Java has
 * no JSON (ADR 0022), so the fields of a line are plain text, separated by tabs: a list is written
 * with commas between its items, and a missing value as {@code null}.
 */
final class Lines {
    /** One scenario: the answers to its requests, from a state that belongs to it alone. */
    @FunctionalInterface
    interface Scenario {
        String answer(String[] request) throws Watch.Refused;
    }

    private static final String NEXT_SCENARIO = "---";

    private Lines() {}

    /** Answers every request on the standard input, with a new scenario after each {@code ---}. */
    static void serve(Supplier<Scenario> start) throws IOException, Watch.Refused {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        PrintStream out = new PrintStream(System.out, false, StandardCharsets.UTF_8);
        Scenario scenario = null;
        for (String line = in.readLine(); line != null; line = in.readLine()) {
            if (line.equals(NEXT_SCENARIO)) {
                scenario = start.get();
                out.print(NEXT_SCENARIO + "\n");
            } else if (scenario == null) {
                throw new IllegalStateException("A request came before the first scenario: " + line);
            } else {
                out.print(scenario.answer(line.split("\t", -1)) + "\n");
            }
        }
        out.flush();
    }

    /** The fields of one answer. */
    static String line(Object... fields) {
        return Arrays.stream(fields).map(Lines::text).collect(Collectors.joining("\t"));
    }

    /** A value as the tests write it. */
    static String text(Object value) {
        if (value == null) return "null";
        if (value instanceof Collection<?> items) {
            return items.stream().map(Lines::text).collect(Collectors.joining(","));
        }
        return value.toString();
    }
}
