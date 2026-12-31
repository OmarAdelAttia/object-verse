/// <summary>
/// Runs the requests of the parity test against the C# car of the lesson Classes and objects, one
/// car for each scenario. A request is a method of the car, or <c>Repaint</c> and a color after a
/// tab. Each answer is what the method returned, then the color, whether the engine is on, the speed
/// and the fuel, which the properties of the car show.
/// </summary>
internal static class CarParityRunner
{
    public static void Main()
    {
        Lines.Serve(() =>
        {
            object car = Watch.Make("Cars.Car");
            return request =>
            {
                object? accepted = request.Length > 1
                    ? Watch.Call(car, request[0], request[1])
                    : Watch.Call(car, request[0]);
                return Lines.Line(accepted, Watch.Get(car, "Color"), Watch.Get(car, "EngineOn"),
                    Watch.Get(car, "Speed"), Watch.Get(car, "Fuel"));
            };
        });
    }
}
