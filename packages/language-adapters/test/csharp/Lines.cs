using System.Collections;
using System.Text;

/// <summary>
/// How a parity test talks to a runner, as in Java. The test writes one request per line, with a
/// line <c>---</c> before each scenario, and reads one line back for each request. The fields of a
/// line are plain text, separated by tabs: a list is written with commas between its items, a truth
/// value as <c>true</c> or <c>false</c>, and a missing value as <c>null</c>.
/// </summary>
internal static class Lines
{
    private const string NextScenario = "---";

    /// <summary>Answers every request on the standard input, with a new scenario after each <c>---</c>.</summary>
    public static void Serve(Func<Func<string[], string>> start)
    {
        using var input = new StreamReader(Console.OpenStandardInput(), new UTF8Encoding(false));
        using var output = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false));
        Func<string[], string>? scenario = null;
        for (string? line = input.ReadLine(); line != null; line = input.ReadLine())
        {
            if (line == NextScenario)
            {
                scenario = start();
                output.Write(NextScenario + "\n");
            }
            else if (scenario == null)
            {
                throw new InvalidOperationException($"A request came before the first scenario: {line}");
            }
            else
            {
                output.Write(scenario(line.Split('\t')) + "\n");
            }
        }
    }

    /// <summary>The fields of one answer.</summary>
    public static string Line(params object?[] fields) => string.Join("\t", fields.Select(Text));

    /// <summary>A value as the tests write it.</summary>
    public static string Text(object? value) => value switch
    {
        null => "null",
        bool truth => truth ? "true" : "false",
        string text => text,
        IEnumerable items => string.Join(",", items.Cast<object?>().Select(Text)),
        _ => value.ToString() ?? "null",
    };
}
