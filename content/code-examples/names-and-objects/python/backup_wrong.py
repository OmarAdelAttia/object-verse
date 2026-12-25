from sample import Sample

# @region snippet
today = Sample()
today.add(12)
backup = today  # meant as a backup, but it is only a second name
today.add(15)
print(backup.readings)
print(backup is today)
# @end
