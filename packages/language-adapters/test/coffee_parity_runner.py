"""Runs scenarios against the Python classes of the abstraction lesson and reports what happened.

Reads JSON on stdin: the steps that the program "by hand" calls, and a list of scenarios. Each
scenario is a list of [target, operation] pairs, where the target is "beans" or "capsules" and the
operation is "brew", "fill" or "by_hand".

Every method of a class that is not part of the contract counts as a step. Each call of one is
recorded, without a leading underscore, so that the order of the steps can be compared as well.
"""

import json
import sys

sys.path.insert(0, sys.argv[1])

from coffee import BeanMachine, CapsuleMachine  # noqa: E402  (the path above has to be set first)

CONTRACT = {"water", "brew", "fill"}
called = []


def spy(cls, name):
    method = getattr(cls, name)

    def recorded(self, *args):
        called.append(name.lstrip("_"))
        return method(self, *args)

    setattr(cls, name, recorded)


for machine_class in (BeanMachine, CapsuleMachine):
    for name, member in list(vars(machine_class).items()):
        if callable(member) and not name.startswith("__") and name not in CONTRACT:
            spy(machine_class, name)


def by_hand(machine, steps):
    try:
        result = None
        for step in steps:
            result = getattr(machine, step)()
        return result
    except AttributeError:
        return False


def run(scenario, steps):
    machines = {"beans": BeanMachine(), "capsules": CapsuleMachine()}
    observations = []
    for target, operation in scenario:
        machine = machines[target]
        called.clear()
        if operation == "fill":
            machine.fill()
            accepted = True
        elif operation == "brew":
            accepted = machine.brew()
        else:
            accepted = by_hand(machine, steps)
        observations.append(
            {
                "accepted": accepted,
                "called": list(called),
                "beans": machines["beans"].water,
                "capsules": machines["capsules"].water,
            }
        )
    return observations


task = json.load(sys.stdin)
json.dump([run(scenario, task["by_hand"]) for scenario in task["scenarios"]], sys.stdout)
