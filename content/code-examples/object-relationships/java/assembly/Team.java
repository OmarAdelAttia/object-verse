package assembly;

import java.util.ArrayList;
import java.util.List;

// @region team
/** Holds the players that it is given. It does not make them. */
public class Team {
    private final List<Player> players;

    public Team(List<Player> players) {
        this.players = new ArrayList<>(players);
    }
    // @end

    public List<String> getNames() {
        return players.stream().map(player -> player.name).toList();
    }

    public boolean has(Player player) {
        return players.contains(player);
    }

    // @region team-remove
    public void remove(Player player) {
        players.remove(player);
    }
    // @end

    // @region team-add
    public void add(Player player) {
        if (!players.contains(player)) players.add(player);
    }
    // @end
}
