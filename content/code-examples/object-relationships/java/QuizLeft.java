import assembly.Player;
import assembly.Team;

// @region snippet
void main() {
    Player sam = new Player("Sam");
    Team team = new Team(List.of(new Player("Mia"), sam));
    team.remove(sam);
    team = null;
    IO.println(sam.name);
}
// @end
