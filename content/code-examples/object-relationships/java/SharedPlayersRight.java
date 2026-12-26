import assembly.Player;
import assembly.Team;

// @region snippet
void main() {
    Player sam = new Player("Sam");
    Team club = new Team(List.of(new Player("Mia"), sam));
    Team national = new Team(List.of(sam, new Player("Lea")));
    IO.println(String.join(", ", club.getNames()) + " / " + String.join(", ", national.getNames()));
    IO.println(club.has(sam) + " " + national.has(sam));
}
// @end
