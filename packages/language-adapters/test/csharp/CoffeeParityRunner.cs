using System.Reflection;

/// <summary>
/// Runs the requests of the parity test against the C# classes of the abstraction lesson, with a new
/// bean machine and a new capsule machine for each scenario. A request is a target, <c>beans</c> or
/// <c>capsules</c>, and <c>Brew</c>, <c>Fill</c> or <c>ByHand</c>, separated by a tab. By hand, the
/// runner calls the steps that <c>Main</c> gets, one after the other, as a program would, and stops
/// at the first one that the machine does not offer.
///
/// Every method of a machine that the contract does not name counts as a step, as in the Java
/// runner, and is watched, the private ones too. Each answer is whether the request was accepted,
/// the steps that were called, the one that failed included, and the water of both machines.
///
/// A request <c>contract</c> and the name of an interface is answered with its members: the
/// methods and the properties that it declares, sorted.
/// </summary>
internal static class CoffeeParityRunner
{
    private static readonly string[] s_machines = ["Coffee.BeanMachine", "Coffee.CapsuleMachine"];

    public static void Main(string[] args)
    {
        string[] byHand = args.Length > 0 ? args[0].Split(',') : [];
        HashSet<string> steps = Steps();
        Lines.Serve(() =>
        {
            object beans = Watch.Make(s_machines[0]);
            object capsules = Watch.Make(s_machines[1]);
            return request =>
            {
                if (request[0] == "contract") return Lines.Line(Contract(request[1]));
                object machine = request[0] == "beans" ? beans : capsules;
                Watch.Entries();
                bool accepted = request[1] switch
                {
                    "Fill" => Fill(machine),
                    "Brew" => (bool)Watch.Call(machine, "Brew")!,
                    _ => ByHand(machine, byHand),
                };
                List<string> called = [.. Watch.Entries().Select(entry => entry.Method).Where(steps.Contains)];
                return Lines.Line(accepted, called, Watch.Get(beans, "Water"), Watch.Get(capsules, "Water"));
            };
        });
    }

    private static bool Fill(object machine)
    {
        Watch.Call(machine, "Fill");
        return true;
    }

    private static bool ByHand(object machine, string[] steps)
    {
        object? result = false;
        try
        {
            foreach (string step in steps) result = Watch.Call(machine, step);
        }
        catch (Watch.Refused)
        {
            return false;
        }
        return result is true;
    }

    /// <summary>The methods and properties of an interface, without the accessors of the properties.</summary>
    private static List<string> Contract(string name) =>
        [.. Watch.TypeOf(name).GetMembers()
            .Where(member => member is PropertyInfo or MethodInfo { IsSpecialName: false })
            .Select(member => member.Name)
            .Order(StringComparer.Ordinal)];

    /// <summary>The methods of the machines that the interface <c>ICoffeeMachine</c> does not name.</summary>
    private static HashSet<string> Steps()
    {
        HashSet<string> contract = [.. Contract("Coffee.ICoffeeMachine")];
        HashSet<string> steps = [];
        const BindingFlags declared = BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly;
        foreach (string machine in s_machines)
        {
            foreach (MethodInfo method in Watch.TypeOf(machine).GetMethods(declared))
            {
                if (!method.IsSpecialName && !contract.Contains(method.Name)) steps.Add(method.Name);
            }
        }
        return steps;
    }
}
