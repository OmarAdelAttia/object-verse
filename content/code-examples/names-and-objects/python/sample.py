from collections.abc import Iterable


# @region sample
class Sample:
    """A sample in a jar. It keeps a list of its own with the readings measured on it."""

    def __init__(self, readings: Iterable[int] = ()) -> None:
        self.readings = list(readings)
    # @end

    # @region add
    def add(self, reading: int) -> None:
        self.readings.append(reading)
    # @end


# @region measure
def measure(sample: Sample) -> None:
    """Measures a sample. The name sample exists only while measure runs."""
    sample.add(7)
# @end
