import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Runs the requests of the parity test against the Java class of the lesson Names and objects. The
 * method {@code main} gets the names, each with the reading that adding through it measures, such
 * as {@code today:12}, separated by commas. Both names lead to no sample at the start.
 *
 * <p>A request is {@code create}, {@code release}, {@code add} or {@code call} and a name,
 * {@code alias}, a name and the name that it gets the sample of, or {@code return}, separated by
 * tabs. While {@code measure} works, until {@code return}, every other request changes nothing.
 * The samples are numbered from 1 in the order in which they were made, and compared by identity.
 *
 * <p>Each answer is whether the request changed something; the sample that each name leads to,
 * {@code null} for none; the sample that the parameter of {@code measure} received, which the
 * watcher sees when the method starts; and each sample that is still there, as its number and its
 * readings, such as {@code 1:12,9}, separated by spaces. Java does not say when its garbage
 * collector frees an object, so a sample counts as there while a name or {@code measure} reaches it.
 */
public final class MemoryParityRunner {
    private static final Watch WATCH = new Watch(List.of("lab."), Set.of("measure"), false);

    private final Map<String, Integer> readings;
    private final Map<String, Object> names = new LinkedHashMap<>();
    private final List<Object> made = new ArrayList<>();
    private Object inside;
    private Object measuring;

    private MemoryParityRunner(Map<String, Integer> readings) {
        this.readings = readings;
        for (String name : readings.keySet()) names.put(name, null);
    }

    public static void main(String[] args) throws IOException, Watch.Refused {
        Map<String, Integer> readings = new LinkedHashMap<>();
        for (String name : args[0].split(",")) {
            String[] parts = name.split(":");
            readings.put(parts[0], Integer.parseInt(parts[1]));
        }
        Lines.serve(() -> new MemoryParityRunner(readings)::answer);
    }

    private String answer(String[] request) throws Watch.Refused {
        String type = request[0];
        boolean changed = true;
        if (type.equals("return")) {
            changed = inside != null;
            inside = null;
            measuring = null;
        } else if (inside != null) {
            changed = false;
        } else if (type.equals("create")) {
            Object sample = WATCH.make("lab.Sample");
            names.put(request[1], sample);
            made.add(sample);
        } else if (type.equals("alias")) {
            names.put(request[1], names.get(request[2]));
        } else if (type.equals("release")) {
            names.put(request[1], null);
        } else {
            Object sample = names.get(request[1]);
            if (sample == null) {
                changed = false;
            } else if (type.equals("add")) {
                Watch.call(sample, "add", readings.get(request[1]));
            } else {
                Watch.entries();
                WATCH.callStatic("lab.Lab", "measure", sample);
                measuring = Watch.entries().getFirst().argument();
                inside = sample;
            }
        }
        Set<Object> reached = Collections.newSetFromMap(new IdentityHashMap<>());
        for (Object sample : names.values()) if (sample != null) reached.add(sample);
        if (inside != null) reached.add(inside);
        List<String> samples = new ArrayList<>();
        for (Object sample : made) {
            if (reached.contains(sample)) samples.add(numberOf(sample) + ":" + Lines.text(Watch.field(sample, "readings")));
        }
        List<Object> fields = new ArrayList<>(List.of(changed));
        for (Object sample : names.values()) fields.add(numberOf(sample));
        fields.add(numberOf(measuring));
        fields.add(String.join(" ", samples));
        return Lines.line(fields.toArray());
    }

    /** The number of a sample, counted from 1 in the order in which they were made, or null. */
    private Integer numberOf(Object sample) {
        for (int index = 0; index < made.size(); index++) {
            if (made.get(index) == sample) return index + 1;
        }
        return null;
    }
}
