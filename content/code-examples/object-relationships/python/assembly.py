# @region room
class Room:
    """A room of a house. Only the house that makes it holds it."""

    def __init__(self, name: str) -> None:
        self.name = name
# @end


# @region house
class House:
    """Makes its rooms itself when it is built. It offers no way to take one out."""

    def __init__(self) -> None:
        self._rooms = [Room("kitchen"), Room("living room"), Room("bedroom")]
    # @end

    @property
    def room_names(self) -> list[str]:
        return [room.name for room in self._rooms]


# @region player
class Player:
    """A player exists before any team, and after it."""

    def __init__(self, name: str) -> None:
        self.name = name
# @end


# @region team
class Team:
    """Holds the players that it is given. It does not make them."""

    def __init__(self, players: list[Player]) -> None:
        self._players = list(players)
    # @end

    @property
    def names(self) -> list[str]:
        return [player.name for player in self._players]

    def has(self, player: Player) -> bool:
        return player in self._players

    # @region team-remove
    def remove(self, player: Player) -> None:
        if player in self._players:
            self._players.remove(player)
    # @end

    # @region team-add
    def add(self, player: Player) -> None:
        if player not in self._players:
            self._players.append(player)
    # @end
