using Relationships;

// @region snippet
var sam = new Player("Sam");
var club = new Team([new Player("Mia"), sam]);
var national = new Team([sam, new Player("Lea")]);
Console.WriteLine(
    $"{string.Join(", ", club.GetNames())} / {string.Join(", ", national.GetNames())}");
Console.WriteLine($"{club.Has(sam)} {national.Has(sam)}");
// @end
