namespace Relationships;

// @region room
// A room of a house. Only the house that makes it holds it.
public class Room
{
    public Room(string name)
    {
        Name = name;
    }

    public string Name { get; }
}
// @end
