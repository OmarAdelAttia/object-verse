using Relationships;

// @region snippet
var sam = new Player("Sam");
var team = new Team([new Player("Mia"), sam]);
team.Remove(sam);
team = null;
Console.WriteLine(sam.Name);
// @end
