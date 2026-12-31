/// <summary>
/// Runs the media classes of the transfer step of the polymorphism lesson, which the program
/// <c>Player.cs</c> declares after its statements.
///
/// Two requests, with their fields separated by tabs: <c>structure</c> and the name of a class,
/// answered with the class that it extends, <c>null</c> for none, and whether it writes <c>Play</c>
/// itself; and <c>play</c> and the name of a class, which makes an item of that class and plays it,
/// answered with the classes whose <c>Play</c> ran, in order, and what it returned.
/// </summary>
internal static class MediaParityRunner
{
    public static void Main()
    {
        Lines.Serve(() => Answer);
    }

    private static string Answer(string[] request)
    {
        string name = request[1];
        if (request[0] == "structure") return Lines.Line(Watch.Base(name), Watch.Declares(name, ["Play"]).Count > 0);
        object item = Watch.Make(name);
        Watch.Entries();
        object? returned = Watch.Call(item, "Play");
        return Lines.Line(Watch.Entries().Select(entry => entry.Owner).ToList(), returned);
    }
}
