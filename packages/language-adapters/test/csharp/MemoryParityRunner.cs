/// <summary>
/// Runs the requests of the parity test of the lesson Names and objects against the C# classes of
/// the lesson. The method <c>Main</c> gets the names and the reading that each one adds, such as
/// <c>today:12</c>, separated by commas. Each name leads to no sample before each scenario.
///
/// A request is a type and its names, separated by tabs: <c>create</c>, <c>alias</c>,
/// <c>release</c>, <c>add</c>, <c>call</c> or <c>return</c>, as in the engine. The answer is whether
/// the step changed something, the number of the sample that each name leads to, the number of the
/// sample that the name of <c>Measure</c> leads to while it runs, which the method itself reports
/// when it starts, and each sample that something still reaches, as its number and its readings.
/// </summary>
internal static class MemoryParityRunner
{
    public static void Main(string[] args)
    {
        List<(string Name, int Reading)> readings = [.. args[0].Split(',').Select(entry =>
        {
            string[] parts = entry.Split(':');
            return (parts[0], int.Parse(parts[1]));
        })];
        Lines.Serve(() =>
        {
            Dictionary<string, object?> names = [];
            foreach ((string name, int _) in readings) names[name] = null;
            List<object> made = [];
            object? inside = null;
            object? measuring = null;
            string? NumberOf(object? sample)
            {
                int index = made.FindIndex(found => ReferenceEquals(found, sample));
                return index < 0 ? null : (index + 1).ToString();
            }
            return request =>
            {
                string type = request[0];
                bool changed = true;
                if (type == "return")
                {
                    changed = inside != null;
                    inside = null;
                    measuring = null;
                }
                else if (inside != null)
                {
                    changed = false;
                }
                else if (type == "create")
                {
                    object sample = Watch.Make("Laboratory.Sample");
                    names[request[1]] = sample;
                    made.Add(sample);
                }
                else if (type == "alias")
                {
                    names[request[1]] = names[request[2]];
                }
                else if (type == "release")
                {
                    names[request[1]] = null;
                }
                else if (names[request[1]] is not { } sample)
                {
                    changed = false;
                }
                else if (type == "add")
                {
                    Watch.Call(sample, "Add", readings.First(entry => entry.Name == request[1]).Reading);
                }
                else
                {
                    Watch.Entries();
                    Watch.CallStatic("Laboratory.Lab", "Measure", sample);
                    measuring = Watch.Entries()[0].Argument;
                    inside = sample;
                }
                HashSet<object> reached = new(ReferenceEqualityComparer.Instance);
                foreach (object? sample in names.Values) if (sample != null) reached.Add(sample);
                if (inside != null) reached.Add(inside);
                List<string> samples = [.. made.Where(reached.Contains)
                    .Select(sample => $"{NumberOf(sample)}:{Lines.Text(Watch.Get(sample, "Readings"))}")];
                List<object?> fields = [changed, .. names.Values.Select(NumberOf), NumberOf(measuring), string.Join(" ", samples)];
                return Lines.Line([.. fields]);
            };
        });
    }
}
