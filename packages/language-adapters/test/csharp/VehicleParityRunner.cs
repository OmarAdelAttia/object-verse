/// <summary>
/// Runs the requests of the parity test against the C# classes of the inheritance lesson. A request
/// is a target, <c>car</c>, <c>motorcycle</c> or <c>truck</c>, and <c>build</c> or one of the
/// methods <c>Accelerate</c>, <c>Brake</c>, <c>Honk</c> and <c>Load</c>, separated by a tab.
///
/// Each answer has these fields: whether the request was accepted; the classes whose methods ran,
/// in the order in which they started; for a new vehicle, each constructor in the order in which it
/// returned, with the fields that it set, such as <c>Vehicle:_wheels,_speed Truck:_cargo</c>; what
/// <c>Honk</c> returned; and the car, the motorcycle and the truck, each as its wheels and speed,
/// with the cargo of the truck.
///
/// A request <c>declares</c>, the name of a class and a list of methods is answered with the
/// methods of the list that the class writes itself.
/// </summary>
internal static class VehicleParityRunner
{
    private static readonly Dictionary<string, string> s_classOf = new()
    {
        ["car"] = "Vehicles.Car",
        ["motorcycle"] = "Vehicles.Motorcycle",
        ["truck"] = "Vehicles.Truck",
    };

    private static readonly string[] s_targets = ["car", "motorcycle", "truck"];

    public static void Main()
    {
        Lines.Serve(() =>
        {
            Dictionary<string, object> vehicles = [];
            return request => Answer(vehicles, request);
        });
    }

    private static string Answer(Dictionary<string, object> vehicles, string[] request)
    {
        if (request[0] == "declares") return Lines.Line(Watch.Declares($"Vehicles.{request[1]}", request[2].Split(',')));
        string target = request[0];
        string operation = request[1];
        Watch.Entries();
        Watch.Parts();
        bool accepted = true;
        string? built = null;
        string? said = null;
        if (operation == "build")
        {
            vehicles[target] = Watch.Make(s_classOf[target]);
            built = string.Join(" ", Watch.Parts());
        }
        else
        {
            try
            {
                object? result = Watch.Call(vehicles[target], operation);
                if (operation == "Honk") said = (string?)result;
                else if (operation == "Load") accepted = (bool)result!;
            }
            catch (Watch.Refused)
            {
                accepted = false;
            }
        }
        List<string> ran = [.. Watch.Entries().Select(entry => entry.Owner)];
        List<object?> fields = [accepted, ran, built, said];
        foreach (string name in s_targets) fields.Add(Snapshot(vehicles.GetValueOrDefault(name)));
        return Lines.Line([.. fields]);
    }

    private static string? Snapshot(object? vehicle)
    {
        if (vehicle == null) return null;
        List<object?> state = [Watch.Get(vehicle, "Wheels"), Watch.Get(vehicle, "Speed")];
        if (vehicle.GetType().Name == "Truck") state.Add(Watch.Get(vehicle, "Cargo"));
        return Lines.Text(state);
    }
}
