import java.io.IOException;
import java.util.List;
import java.util.Set;

/**
 * Runs the media classes of the transfer step of the polymorphism lesson. They are classes of the
 * compact source file {@code Player.java}, so each one is made with an object of {@code Player}.
 *
 * <p>Two requests, with their fields separated by tabs: {@code structure} and the name of a class,
 * answered with the class that it extends, {@code null} for none, and whether it writes
 * {@code play} itself; and {@code play} and the name of a class, which makes an item of that class
 * and plays it, answered with the classes whose {@code play} ran, in order, and what it returned.
 */
public final class MediaParityRunner {
    private static final Watch WATCH = new Watch(List.of("Player"), Set.of("play"), false);
    private static final Object PROGRAM = WATCH.make("Player");

    public static void main(String[] args) throws IOException, Watch.Refused {
        Lines.serve(() -> MediaParityRunner::answer);
    }

    private static String answer(String[] request) throws Watch.Refused {
        String name = "Player$" + request[1];
        if (request[0].equals("structure")) {
            return Lines.line(WATCH.base(name), !WATCH.declares(name, List.of("play")).isEmpty());
        }
        Object item = WATCH.make(name, PROGRAM);
        Watch.entries();
        Object returned = Watch.call(item, "play");
        return Lines.line(Watch.entries().stream().map(Watch.Entry::owner).toList(), returned);
    }
}
