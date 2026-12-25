from assembly import Player


class OwnTeam:
    """Makes its players itself, as the house makes its rooms."""

    def __init__(self, names: list[str]) -> None:
        self.players = [Player(name) for name in names]


# @region snippet
club = OwnTeam(["Mia", "Sam"])
national = OwnTeam(["Sam", "Lea"])
print(club.players[1].name, national.players[0].name)
print(club.players[1] is national.players[0])
# @end
