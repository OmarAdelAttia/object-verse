from assembly import House, Player, Team

# @region snippet
mia = Player("Mia")
sam = Player("Sam")
lea = Player("Lea")

house = House()
team = Team([mia, sam, lea])
print(", ".join(house.room_names))
print(", ".join(team.names))

house = None  # nothing reaches the house now, and only the house reached its rooms
team = None  # mia, sam and lea still reach the players
print(mia.name, sam.name, lea.name)
# @end
