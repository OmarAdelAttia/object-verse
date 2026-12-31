namespace Relationships;

// @region player
// A player exists before any team, and after it.
public class Player
{
    public Player(string name)
    {
        Name = name;
    }

    public string Name { get; }
}
// @end
