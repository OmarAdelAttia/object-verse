import assembly.Player;

// @region snippet
void main() {
    OwnTeam club = new OwnTeam(List.of("Mia", "Sam"));
    OwnTeam national = new OwnTeam(List.of("Sam", "Lea"));
    IO.println(club.players.get(1).name + " " + national.players.get(0).name);
    IO.println(club.players.get(1) == national.players.get(0));
}
// @end

/** Makes its players itself, as the house makes its rooms. */
class OwnTeam {
    final List<Player> players = new ArrayList<>();

    OwnTeam(List<String> names) {
        for (String name : names) players.add(new Player(name));
    }
}
