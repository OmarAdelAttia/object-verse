"""Runs scenarios against the Python class of the lesson Names and objects.

Reads JSON on stdin: the reading that adding through each name writes, and a list of scenarios, each
a list of [type, name, same_as] triples. Both names lead to nothing before each scenario.

After each step it reports which sample each name leads to, counted from 1 in the order in which the
program made them, the readings of every sample that still exists, and while measure runs, the
sample that its own name leads to. The runner keeps only weak references to the samples, which do
not keep them alive. CPython frees an object as soon as nothing refers to it, unless it is part of
a cycle, and these samples never are. So the report shows the step in which CPython let each sample
go.

Measure runs to its end in one call, as in every program. A profiler, called at the return of
measure while its frame still exists, reads which sample the frame's name leads to. Until the next
"return" of the scenario, the runner then refuses other requests, as the page does.
"""

import json
import sys
import weakref

sys.path.insert(0, sys.argv[1])

from sample import Sample, measure  # noqa: E402  (the path above has to be set first)

request = json.load(sys.stdin)
readings = request["readings"]


def number_of(made, value):
    """The number of a sample by its identity, or None for nothing."""
    if value is None:
        return None
    for index, reference in enumerate(made):
        if reference() is value:
            return index + 1
    raise LookupError("a sample that the runner did not make")


def observe(names, made, inside, refused):
    return {
        "changed": not refused,
        "names": {key: number_of(made, value) for key, value in names.items()},
        "measuring": inside,
        "samples": [
            {"id": index + 1, "readings": list(reference().readings)}
            for index, reference in enumerate(made)
            if reference() is not None
        ],
    }


def call_measure(made, sample):
    """Calls measure and returns the number of the sample that its frame's name leads to."""
    seen = []

    def watch(frame, event, _argument):
        if event == "return" and frame.f_code is measure.__code__:
            seen.append(number_of(made, frame.f_locals["sample"]))

    sys.setprofile(watch)
    try:
        measure(sample)
    finally:
        sys.setprofile(None)
    return seen[0]


def run(scenario):
    names = {"today": None, "backup": None}
    made = []
    inside = None
    observations = []
    for kind, name, same_as in scenario:
        refused = False
        if kind == "return":
            refused = inside is None
            inside = None
        elif inside is not None:
            refused = True
        elif kind == "create":
            # The sample gets no name of the runner, only the name of the scenario.
            names[name] = Sample()
            made.append(weakref.ref(names[name]))
        elif kind == "alias":
            names[name] = names[same_as]
        elif kind == "release":
            names[name] = None
        elif kind == "add":
            try:
                names[name].add(readings[name])
            except AttributeError:
                refused = True
        elif kind == "call":
            try:
                inside = call_measure(made, names[name])
            except AttributeError:
                refused = True
        observations.append(observe(names, made, inside, refused))
    return observations


json.dump(
    {
        "implementation": sys.implementation.name,
        "observations": [run(scenario) for scenario in request["scenarios"]],
    },
    sys.stdout,
)
