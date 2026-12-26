package assembly;

import java.util.List;

// @region house
/** Makes its rooms itself when it is built. It offers no way to take one out. */
public class House {
    private final List<Room> rooms =
            List.of(new Room("kitchen"), new Room("living room"), new Room("bedroom"));
    // @end

    public List<String> getRoomNames() {
        return rooms.stream().map(room -> room.name).toList();
    }
}
