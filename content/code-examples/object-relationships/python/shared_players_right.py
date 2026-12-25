from assembly import Player, Team

# @region snippet
sam = Player("Sam")
club = Team([Player("Mia"), sam])
national = Team([sam, Player("Lea")])
print(", ".join(club.names), "/", ", ".join(national.names))
print(club.has(sam), national.has(sam))
# @end
