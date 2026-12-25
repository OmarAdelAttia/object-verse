"""Runs scenarios against the Python classes of the polymorphism lesson and reports what happened.

Reads JSON on stdin: the rules of the simulation and a list of scenarios. Each scenario is a list
of [target, type] pairs, where the target names an object, such as "card", and the type is "pay"
or "add". The objects of the opening exist before each scenario, each with its money.

Each payment goes through the checkout of the lesson, and every `pay` that a class writes itself
is watched while it runs, so that the classes whose code ran can be compared in order.
"""

import json
import sys

sys.path.insert(0, sys.argv[1])

import payments  # noqa: E402  (the path above has to be set first)

request = json.load(sys.stdin)
CLASS_OF = {target: getattr(payments, name) for target, name in request["classOf"].items()}
CLASSES = [getattr(payments, name) for name in request["classes"]]

ran = []


def watch(cls):
    method = vars(cls)["pay"]

    def watched(self, amount):
        ran.append(cls.__name__)
        return method(self, amount)

    cls.pay = watched


# The class that each class extends, and whether it writes `pay` itself.
structure = {}
for cls in CLASSES:
    base = cls.__bases__[0]
    structure[cls.__name__] = [None if base is object else base.__name__, "pay" in vars(cls)]
    if "pay" in vars(cls):
        watch(cls)


def money(objects):
    return {target: None if item is None else item.money for target, item in objects.items()}


def run(scenario):
    objects = {target: None for target in CLASS_OF}
    for target in request["opening"]:
        objects[target] = CLASS_OF[target](request["money"][target])
    observations = []
    for target, kind in scenario:
        ran.clear()
        payment = objects[target]
        accepted, returned = False, None
        if kind == "add":
            if payment is None:
                objects[target] = CLASS_OF[target](request["money"][target])
                accepted = True
        elif payment is not None:
            before = payment.money
            returned = payments.checkout(payment, request["bill"])
            accepted = payment.money != before
        observations.append(
            {"accepted": accepted, "ran": list(ran), "returned": returned, "money": money(objects)}
        )
    return observations


json.dump(
    {"structure": structure, "observations": [run(scenario) for scenario in request["scenarios"]]},
    sys.stdout,
)
