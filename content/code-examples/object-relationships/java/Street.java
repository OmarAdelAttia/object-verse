import assembly.House;
import assembly.Player;
import assembly.Team;

// @region snippet
void main() {
    Player mia = new Player("Mia");
    Player sam = new Player("Sam");
    Player lea = new Player("Lea");

    House house = new House();
    Team team = new Team(List.of(mia, sam, lea));
    IO.println(String.join(", ", house.getRoomNames()));
    IO.println(String.join(", ", team.getNames()));

    house = null; // nothing reaches the house now, and only the house reached its rooms
    team = null; // mia, sam and lea still reach the players
    IO.println(mia.name + " " + sam.name + " " + lea.name);
}
// @end
