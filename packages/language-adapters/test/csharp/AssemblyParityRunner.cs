using System.Collections;

/// <summary>
/// Runs the requests of the parity test against the C# classes of the lesson Object relationships.
/// The method <c>Main</c> gets the players, each as its key and its name, such as <c>mia:Mia</c>,
/// separated by commas. They exist before each scenario, and the house and the team do not.
///
/// A request is a type and, for some types, a room or a player, separated by a tab. The answer is
/// whether the step changed something, the rooms of the house and the names of the team, each
/// <c>null</c> when it does not exist. A request <c>public</c> and the name of a class is answered
/// with the members that the class makes public itself, sorted.
/// </summary>
internal static class AssemblyParityRunner
{
    public static void Main(string[] args)
    {
        List<(string Key, string Name)> names = [.. args[0].Split(',').Select(entry =>
        {
            string[] parts = entry.Split(':');
            return (parts[0], parts[1]);
        })];
        Lines.Serve(() =>
        {
            Dictionary<string, object> players = [];
            foreach ((string key, string name) in names) players[key] = Watch.Make("Relationships.Player", name);
            object? house = null;
            object? team = null;
            return request =>
            {
                string type = request[0];
                if (type == "public") return Lines.Line(Watch.PublicMembers(request[1]));
                bool changed = false;
                if (type == "build" && house == null)
                {
                    house = Watch.Make("Relationships.House");
                    changed = true;
                }
                else if (type == "demolish" && house != null)
                {
                    house = null;
                    changed = true;
                }
                else if (type == "form" && team == null)
                {
                    team = Watch.Make("Relationships.Team", ListOf("Relationships.Player", players.Values));
                    changed = true;
                }
                else if (type == "dissolve" && team != null)
                {
                    team = null;
                    changed = true;
                }
                else if ((type == "leave" || type == "join") && team != null)
                {
                    // The class decides by itself whether the player is in the team already.
                    string before = Lines.Text(Watch.Call(team, "GetNames"));
                    Watch.Call(team, type == "leave" ? "Remove" : "Add", players[request[1]]);
                    changed = Lines.Text(Watch.Call(team, "GetNames")) != before;
                }
                object? rooms = house == null ? null : Watch.Call(house, "GetRoomNames");
                object? members = team == null ? null : Watch.Call(team, "GetNames");
                return Lines.Line(changed, rooms, members);
            };
        });
    }

    /// <summary>A list of the type that a constructor of the lesson takes, such as <c>List&lt;Player&gt;</c>.</summary>
    private static object ListOf(string type, IEnumerable<object> items)
    {
        var list = (IList)Activator.CreateInstance(typeof(List<>).MakeGenericType(Watch.TypeOf(type)))!;
        foreach (object item in items) list.Add(item);
        return list;
    }
}
