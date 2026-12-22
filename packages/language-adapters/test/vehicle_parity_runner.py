"""Runs scenarios against the Python classes of the inheritance lesson and reports what happened.

Reads JSON on stdin: a list of scenarios. Each scenario is a list of [target, operation] pairs,
where the target is "car", "motorcycle" or "truck" and the operation is "build" or one of the
methods "accelerate", "brake", "honk" and "load".

The methods of the lesson are watched while they run, so that the classes whose code ran can be
compared in order. While an object is built, every field that a constructor sets is recorded with
the class of that constructor, and so is the order in which the constructors return.
"""

import json
import sys

sys.path.insert(0, sys.argv[1])

from vehicles import Car, Motorcycle, Truck, Vehicle  # noqa: E402  (the path above has to be set first)

CLASSES = (Vehicle, Car, Motorcycle, Truck)
CLASS_OF = {"car": Car, "motorcycle": Motorcycle, "truck": Truck}
METHODS = ("accelerate", "brake", "honk", "load")
# The code of each constructor as written, before it is watched.
CONSTRUCTORS = {vars(cls)["__init__"].__code__: cls.__name__ for cls in CLASSES}

ran = []
returned = []
fields = {}


def watch_method(cls, name):
    method = vars(cls)[name]

    def watched(self, *args):
        ran.append(cls.__name__)
        return method(self, *args)

    setattr(cls, name, watched)


def watch_constructor(cls):
    constructor = vars(cls)["__init__"]

    def watched(self, *args):
        constructor(self, *args)
        returned.append(cls.__name__)

    cls.__init__ = watched


def record(self, name, value):
    writer = CONSTRUCTORS.get(sys._getframe(1).f_code)
    if writer:
        fields.setdefault(writer, []).append(name.lstrip("_"))
    object.__setattr__(self, name, value)


for cls in CLASSES:
    for name in METHODS:
        if name in vars(cls):
            watch_method(cls, name)
    watch_constructor(cls)
Vehicle.__setattr__ = record


def snapshot(vehicle):
    if vehicle is None:
        return None
    state = {"wheels": vehicle.wheels, "speed": vehicle.speed}
    if isinstance(vehicle, Truck):
        state["cargo"] = vehicle.cargo
    return state


def run(scenario):
    vehicles = {"car": None, "motorcycle": None, "truck": None}
    observations = []
    for target, operation in scenario:
        ran.clear()
        returned.clear()
        fields.clear()
        accepted, built, said = True, None, None
        if operation == "build":
            vehicles[target] = CLASS_OF[target]()
            built = [[owner, fields.get(owner, [])] for owner in returned]
        else:
            try:
                result = getattr(vehicles[target], operation)()
            except AttributeError:
                accepted = False
            else:
                if operation == "honk":
                    said = result
                elif operation == "load":
                    accepted = result
        observation = {"accepted": accepted, "ran": list(ran), "built": built, "said": said}
        observation.update((name, snapshot(vehicle)) for name, vehicle in vehicles.items())
        observations.append(observation)
    return observations


json.dump([run(scenario) for scenario in json.load(sys.stdin)], sys.stdout)
