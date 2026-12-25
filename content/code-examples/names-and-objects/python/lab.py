from sample import Sample, measure

# @region snippet
today = Sample()
backup = today  # a second name for the same sample, not a second sample
today.add(12)
print(backup.readings)

today = Sample()  # today leads to a new sample, and backup still leads to the first
print(today.readings, backup.readings)

backup = None  # nothing leads to the first sample any more
measure(today)  # inside measure, the name sample leads to the same sample as today
print(today.readings)
# @end
