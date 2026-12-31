using Laboratory;

// @region snippet
var today = new Sample();
today.Add(12);
var backup = new Sample(today.Readings); // a new sample, with a list of its own
today.Add(15);
Console.WriteLine($"[{string.Join(", ", backup.Readings)}]");
Console.WriteLine(backup == today);
// @end
