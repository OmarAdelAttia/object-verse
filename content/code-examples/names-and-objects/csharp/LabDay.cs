using Laboratory;
using static Laboratory.Lab;

// @region snippet
var today = new Sample();
Sample? backup = today; // a second name for the same sample, not a second sample
today.Add(12);
Console.WriteLine($"[{string.Join(", ", backup.Readings)}]");

today = new Sample(); // today leads to a new sample, and backup still leads to the first
Console.WriteLine($"[{string.Join(", ", today.Readings)}] [{string.Join(", ", backup.Readings)}]");

backup = null; // nothing leads to the first sample any more
Measure(today); // inside Measure, the name sample leads to the same sample as today
Console.WriteLine($"[{string.Join(", ", today.Readings)}]");
// @end
