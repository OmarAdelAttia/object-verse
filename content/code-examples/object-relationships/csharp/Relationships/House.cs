namespace Relationships;

// @region house
// Makes its rooms itself when it is built. It offers no way to take one out.
public class House
{
    private readonly List<Room> _rooms =
        [new Room("kitchen"), new Room("living room"), new Room("bedroom")];
    // @end

    public List<string> GetRoomNames()
    {
        return _rooms.Select(room => room.Name).ToList();
    }
}
