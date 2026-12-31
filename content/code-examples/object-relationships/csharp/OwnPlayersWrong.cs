using Relationships;

// @region snippet
var club = new OwnTeam(["Mia", "Sam"]);
var national = new OwnTeam(["Sam", "Lea"]);
Console.WriteLine($"{club.Players[1].Name} {national.Players[0].Name}");
Console.WriteLine(club.Players[1] == national.Players[0]);
// @end

// Makes its players itself, as the house makes its rooms.
class OwnTeam
{
    public OwnTeam(List<string> names)
    {
        foreach (string name in names) Players.Add(new Player(name));
    }

    public List<Player> Players { get; } = [];
}
