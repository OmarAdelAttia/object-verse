"""Runs scenarios against the Python Car class from the lesson and reports every state.

Reads a JSON list of scenarios on stdin. Each scenario is a list of [method, argument] pairs.
"""

import json
import sys

sys.path.insert(0, sys.argv[1])

from car import Car  # noqa: E402  (the path above has to be set first)


def observe(car, accepted):
    return {
        "accepted": accepted,
        "color": car.color,
        "engineOn": car.engine_on,
        "speed": car.speed,
        "fuel": car.fuel,
    }


def run(scenario):
    car = Car()
    states = []
    for method, argument in scenario:
        call = getattr(car, method)
        accepted = call(argument) if argument is not None else call()
        states.append(observe(car, accepted))
    return states


json.dump([run(scenario) for scenario in json.load(sys.stdin)], sys.stdout)
