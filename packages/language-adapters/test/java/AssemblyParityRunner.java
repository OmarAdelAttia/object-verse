import java.io.IOException;
import java.lang.reflect.Member;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

/**
 * Runs the requests of the parity test against the Java classes of the lesson Object relationships.
 * The method {@code main} gets the players, each as its key and its name, such as {@code mia:Mia},
 * separated by commas. They exist before each scenario, and the house and the team do not.
 *
 * <p>A request is a type and, for some types, a room or a player, separated by a tab. The answer is
 * whether the step changed something, the rooms of the house and the names of the team, each
 * {@code null} when it does not exist. A request {@code public} and the name of a class is answered
 * with the members that the class makes public itself, in the order of the alphabet.
 */
public final class AssemblyParityRunner {
    private static final Watch WATCH = new Watch(List.of("assembly."), Set.of(), false);

    private final Map<String, Object> players = new LinkedHashMap<>();
    private Object house;
    private Object team;

    private AssemblyParityRunner(Map<String, String> names) {
        names.forEach((key, name) -> players.put(key, WATCH.make("assembly.Player", name)));
    }

    public static void main(String[] args) throws IOException, Watch.Refused {
        Map<String, String> names = new LinkedHashMap<>();
        for (String player : args[0].split(",")) {
            String[] parts = player.split(":");
            names.put(parts[0], parts[1]);
        }
        Lines.serve(() -> new AssemblyParityRunner(names)::answer);
    }

    private String answer(String[] request) throws Watch.Refused {
        String type = request[0];
        if (type.equals("public")) return Lines.line(publicMembers(request[1]));
        boolean changed = false;
        if (type.equals("build") && house == null) {
            house = WATCH.make("assembly.House");
            changed = true;
        } else if (type.equals("demolish") && house != null) {
            house = null;
            changed = true;
        } else if (type.equals("form") && team == null) {
            team = WATCH.make("assembly.Team", new ArrayList<>(players.values()));
            changed = true;
        } else if (type.equals("dissolve") && team != null) {
            team = null;
            changed = true;
        } else if ((type.equals("leave") || type.equals("join")) && team != null) {
            // The class decides by itself whether the player is in the team already.
            Object before = Watch.get(team, "getNames");
            Watch.call(team, type.equals("leave") ? "remove" : "add", players.get(request[1]));
            changed = !Watch.get(team, "getNames").equals(before);
        }
        Object rooms = house == null ? null : Watch.get(house, "getRoomNames");
        Object names = team == null ? null : Watch.get(team, "getNames");
        return Lines.line(changed, rooms, names);
    }

    private static List<String> publicMembers(String binaryName) {
        Class<?> type = WATCH.type(binaryName);
        return Stream.<Member>concat(Stream.of(type.getDeclaredMethods()), Stream.of(type.getDeclaredFields()))
                .filter(member -> !member.isSynthetic() && Modifier.isPublic(member.getModifiers()))
                .map(Member::getName)
                .sorted()
                .toList();
    }
}
