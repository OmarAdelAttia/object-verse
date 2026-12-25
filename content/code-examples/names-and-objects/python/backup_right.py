from sample import Sample

# @region snippet
today = Sample()
today.add(12)
backup = Sample(today.readings)  # a new sample, with a list of its own
today.add(15)
print(backup.readings)
print(backup is today)
# @end
