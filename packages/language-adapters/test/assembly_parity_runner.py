"""Runs scenarios against the Python classes of the lesson Object relationships.

Reads JSON on stdin: a list of scenarios, each a list of [type, argument] pairs, where the argument
names a room or a player, or is null. The three players exist before each scenario, and the house
and the team do not.

Each step reports whether it changed something, the rooms of the house and the names of the team,
so that they can be compared with the simulation step by step. It also reports the public names of
`House`, which show whether other code could take a room out.
"""

import json
import sys

sys.path.insert(0, sys.argv[1])

from assembly import House, Player, Team  # noqa: E402  (the path above has to be set first)

request = json.load(sys.stdin)


def run(scenario):
    players = {key: Player(name) for key, name in request["players"].items()}
    house, team = None, None
    observations = []
    for kind, argument in scenario:
        changed = False
        if kind == "build" and house is None:
            house, changed = House(), True
        elif kind == "demolish" and house is not None:
            house, changed = None, True
        elif kind == "form" and team is None:
            team, changed = Team(list(players.values())), True
        elif kind == "dissolve" and team is not None:
            team, changed = None, True
        elif kind in ("leave", "join") and team is not None:
            # The class decides by itself whether the player is in the team already.
            before = team.names
            (team.remove if kind == "leave" else team.add)(players[argument])
            changed = team.names != before
        observations.append(
            {
                "changed": changed,
                "rooms": None if house is None else house.room_names,
                "team": None if team is None else team.names,
            }
        )
    return observations


public = sorted(name for name in dir(House) if not name.startswith("_"))
json.dump({"public": public, "observations": [run(s) for s in request["scenarios"]]}, sys.stdout)
