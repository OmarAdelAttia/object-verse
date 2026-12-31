using Laboratory;

// @region snippet
var first = new Sample();
Sample second = first;
second.Add(4);
Console.WriteLine($"[{string.Join(", ", first.Readings)}]");
// @end
