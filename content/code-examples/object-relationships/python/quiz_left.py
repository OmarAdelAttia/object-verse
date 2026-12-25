from assembly import Player, Team

# @region snippet
sam = Player("Sam")
team = Team([Player("Mia"), sam])
team.remove(sam)
team = None
print(sam.name)
# @end
