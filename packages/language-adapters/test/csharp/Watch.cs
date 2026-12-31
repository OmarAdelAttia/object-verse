using System.Reflection;
using System.Runtime.CompilerServices;

/// <summary>
/// What the code of a lesson does while a runner uses it, as the class <c>Watch</c> of the Java
/// runners reports it. <c>Instrument.cs</c> writes the reports into copies of the lesson files:
/// each watched method reports its class when it starts, with its first argument, and each watched
/// constructor reports the fields and properties that it sets, its initializers included, and the
/// moment it returns. The files of the lesson stay as they are.
///
/// A runner reaches the classes of the lesson only by their names and reflection, as a program that
/// calls a method of the lesson by its name: a method that a program could not call is refused, as
/// the compiler refuses it.
/// </summary>
internal static class Watch
{
    /// <summary>A watched method that started: the name of its class, its name and its first argument.</summary>
    public sealed record Entry(string Owner, string Method, object? Argument);

    /// <summary>A field that a constructor of a class set, or, without a field, the return of the constructor.</summary>
    private sealed record Construction(string Owner, string? Field);

    /// <summary>A request that a compiled program could not make, such as a method that a class lacks.</summary>
    public sealed class Refused(string message) : Exception(message);

    private const BindingFlags Declared =
        BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic
        | BindingFlags.DeclaredOnly;

    private static readonly List<Entry> s_entries = [];
    private static readonly List<Construction> s_construction = [];

    public static void Entered(string owner, string method, object? argument) =>
        s_entries.Add(new Entry(owner, method, argument));

    public static void Assigned(string owner, string field) =>
        s_construction.Add(new Construction(owner, field));

    /// <summary>An initializer of a field or a property, which C# runs before the constructor above.</summary>
    public static T Initialized<T>(string owner, string field, T value)
    {
        s_construction.Add(new Construction(owner, field));
        return value;
    }

    public static void Returned(string owner) => s_construction.Add(new Construction(owner, null));

    /// <summary>The methods that started since the last call, which forgets them.</summary>
    public static List<Entry> Entries()
    {
        List<Entry> copy = [.. s_entries];
        s_entries.Clear();
        return copy;
    }

    /// <summary>
    /// The constructors that returned since the last call, which forgets them, in the order in which
    /// they returned, each with the fields set since the constructor before it returned, such as
    /// <c>Vehicle:_wheels,_speed</c>. A field of another class carries the name of its class, as in
    /// <c>Vehicle:Truck._cargo,_wheels,_speed</c>: C# runs the initializers of a class before the
    /// constructor of the class above it, and then the part above is not built first.
    /// </summary>
    public static List<string> Parts()
    {
        List<string> parts = [];
        List<Construction> fields = [];
        foreach (Construction step in s_construction)
        {
            if (step.Field != null)
            {
                fields.Add(step);
                continue;
            }
            IEnumerable<string> written = fields.Select(field =>
                field.Owner == step.Owner ? field.Field! : $"{field.Owner}.{field.Field}");
            parts.Add($"{step.Owner}:{string.Join(",", written)}");
            fields.Clear();
        }
        s_construction.Clear();
        return parts;
    }

    /// <summary>A class of the lesson, by its full name, such as <c>Vehicles.Truck</c>.</summary>
    public static Type TypeOf(string name) =>
        typeof(Watch).Assembly.GetType(name)
        ?? throw new InvalidOperationException($"{name} is not a class of the lesson");

    /// <summary>Makes an object with the constructor that takes as many arguments as given.</summary>
    public static object Make(string name, params object?[] arguments)
    {
        foreach (ConstructorInfo constructor in TypeOf(name).GetConstructors(Declared))
        {
            if (constructor.IsStatic || constructor.GetParameters().Length != arguments.Length) continue;
            return Invoke(() => constructor.Invoke(arguments))!;
        }
        throw new InvalidOperationException($"{name} has no constructor for {arguments.Length} arguments");
    }

    /// <summary>
    /// Calls a method of the object as a program outside its classes would: one that the class of
    /// the object, or a class above it, makes public or internal. A private or protected method is
    /// refused, as the compiler refuses it, and so is a method that no such class has.
    /// </summary>
    public static object? Call(object target, string name, params object?[] arguments)
    {
        for (Type? type = target.GetType(); type != null; type = type.BaseType)
        {
            foreach (MethodInfo method in type.GetMethods(Declared))
            {
                if (method.IsStatic || method.Name != name || method.GetParameters().Length != arguments.Length) continue;
                if (!(method.IsPublic || method.IsAssembly || method.IsFamilyOrAssembly)) continue;
                return Invoke(() => method.Invoke(target, arguments));
            }
        }
        throw new Refused($"{target.GetType().Name} offers no {name}");
    }

    /// <summary>Reads a property as a program does: only one that its class lets others read.</summary>
    public static object? Get(object target, string name)
    {
        PropertyInfo property = target.GetType().GetProperty(name, BindingFlags.Instance | BindingFlags.Public)
            ?? throw new InvalidOperationException($"{target.GetType().Name} shows no {name}");
        return property.GetValue(target);
    }

    /// <summary>
    /// Writes a property as a program does: only one whose set accessor is public. The compiler
    /// refuses a program that writes any other, with CS0272 or CS0200, so this refuses it too.
    /// </summary>
    public static void Set(object target, string name, object? value)
    {
        PropertyInfo? property = target.GetType().GetProperty(name, BindingFlags.Instance | BindingFlags.Public);
        if (property?.SetMethod is not { IsPublic: true } setter)
        {
            throw new Refused($"{target.GetType().Name} lets no program write {name}");
        }
        Invoke(() => setter.Invoke(target, [value]));
    }

    /// <summary>Calls a static method of a class of the lesson that the class makes public.</summary>
    public static object? CallStatic(string name, string method, params object?[] arguments)
    {
        foreach (MethodInfo found in TypeOf(name).GetMethods(BindingFlags.Static | BindingFlags.Public))
        {
            if (found.Name == method && found.GetParameters().Length == arguments.Length)
            {
                return Invoke(() => found.Invoke(null, arguments));
            }
        }
        throw new InvalidOperationException($"{name} has no public static method {method}");
    }

    /// <summary>Sets a static property of a class of the lesson, as the program of the lesson does.</summary>
    public static void SetStatic(string name, string property, object? value)
    {
        PropertyInfo found = TypeOf(name).GetProperty(property, BindingFlags.Static | BindingFlags.Public)
            ?? throw new InvalidOperationException($"{name} has no static property {property}");
        found.SetValue(null, value);
    }

    /// <summary>
    /// The interfaces that a class names itself in its list of base types. Reflection lists those of
    /// the classes above too, so theirs are left out.
    /// </summary>
    public static List<string> Interfaces(string name)
    {
        Type type = TypeOf(name);
        Type[] above = type.BaseType?.GetInterfaces() ?? [];
        return [.. type.GetInterfaces().Except(above).Select(found => found.Name)];
    }

    /// <summary>
    /// The names among these that the class writes itself as methods, in the order given. The
    /// accessors of properties and what the compiler adds are no methods that the class writes.
    /// </summary>
    public static List<string> Declares(string name, IEnumerable<string> names)
    {
        HashSet<string> own = [.. TypeOf(name).GetMethods(Declared)
            .Where(method => !method.IsSpecialName && method.GetCustomAttribute<CompilerGeneratedAttribute>() == null)
            .Select(method => method.Name)];
        return [.. names.Where(own.Contains)];
    }

    /// <summary>The name of the class above, or null when it is <c>object</c>.</summary>
    public static string? Base(string name)
    {
        Type? above = TypeOf(name).BaseType;
        return above == null || above == typeof(object) ? null : above.Name;
    }

    /// <summary>The members that a class makes public itself, fields, properties and methods, sorted.</summary>
    public static List<string> PublicMembers(string name) =>
        [.. TypeOf(name).GetMembers(BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(member => member is FieldInfo or PropertyInfo or MethodInfo { IsSpecialName: false })
            .Select(member => member.Name)
            .Order(StringComparer.Ordinal)];

    /// <summary>Runs a reflected call and throws what the called code threw, not the wrapper of reflection.</summary>
    private static object? Invoke(Func<object?> call)
    {
        try
        {
            return call();
        }
        catch (TargetInvocationException thrown) when (thrown.InnerException != null)
        {
            System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(thrown.InnerException).Throw();
            throw;
        }
    }
}
