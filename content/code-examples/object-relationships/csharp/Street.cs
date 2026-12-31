using Relationships;

// @region snippet
var mia = new Player("Mia");
var sam = new Player("Sam");
var lea = new Player("Lea");

var house = new House();
var team = new Team([mia, sam, lea]);
Console.WriteLine(string.Join(", ", house.GetRoomNames()));
Console.WriteLine(string.Join(", ", team.GetNames()));

house = null; // nothing reaches the house now, and only the house reached its rooms
team = null; // mia, sam and lea still reach the players
Console.WriteLine($"{mia.Name} {sam.Name} {lea.Name}");
// @end
