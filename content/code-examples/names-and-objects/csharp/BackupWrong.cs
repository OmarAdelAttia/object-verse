using Laboratory;

// @region snippet
var today = new Sample();
today.Add(12);
Sample backup = today; // meant as a backup, but it is only a second name
today.Add(15);
Console.WriteLine($"[{string.Join(", ", backup.Readings)}]");
Console.WriteLine(backup == today);
// @end
