namespace Relationships;

// @region team
// Holds the players that it is given. It does not make them.
public class Team
{
    private readonly List<Player> _players;

    public Team(List<Player> players)
    {
        _players = new List<Player>(players);
    }
    // @end

    public List<string> GetNames()
    {
        return _players.Select(player => player.Name).ToList();
    }

    public bool Has(Player player)
    {
        return _players.Contains(player);
    }

    // @region team-remove
    public void Remove(Player player)
    {
        _players.Remove(player);
    }
    // @end

    // @region team-add
    public void Add(Player player)
    {
        if (!_players.Contains(player)) _players.Add(player);
    }
    // @end
}
