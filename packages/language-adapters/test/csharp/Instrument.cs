using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using static Microsoft.CodeAnalysis.CSharp.SyntaxFactory;

// Writes copies of the files of a lesson in which the code reports to `Watch` what it does, as the
// Java runners make the class file API do. The compiler of the SDK parses each file, so nothing here
// reads C# by hand. Usage: Instrument OUTPUT METHODS CONSTRUCTORS FILE...
//
// METHODS names the watched methods, separated by commas, or is `-` for none and `*` for every
// method of the lesson, which a runner then sorts itself. Each watched method reports
// its class, its name and its first argument when it starts. CONSTRUCTORS is `yes` or `no`: with
// `yes`, each constructor reports the fields and properties of its class that it sets and the
// moment it returns, and each initializer of a field or a property reports itself when it runs.
//
// A file with statements outside a class is a program. Its statements would be a second entry
// point beside the runner, so the copy keeps only its types, which the runners use.
string output = args[0];
HashSet<string>? methods = args[1] switch { "*" => null, "-" => [], _ => [.. args[1].Split(',')] };
bool constructors = args[2] == "yes";
CSharpParseOptions options = CSharpParseOptions.Default.WithLanguageVersion(LanguageVersion.CSharp14);
for (int index = 3; index < args.Length; index++)
{
    string file = args[index];
    var root = (CompilationUnitSyntax)CSharpSyntaxTree.ParseText(File.ReadAllText(file), options, file).GetRoot();
    root = root.WithMembers(List(root.Members.Where(member => member is not GlobalStatementSyntax)));
    SyntaxNode watched = new Watcher(methods, constructors).Visit(root);
    File.WriteAllText(Path.Combine(output, $"{index - 3}-{Path.GetFileName(file)}"), watched.ToFullString());
}

/// <summary>Adds the reports to the watched members of each class.</summary>
internal sealed class Watcher(HashSet<string>? methods, bool constructors) : CSharpSyntaxRewriter
{
    public override SyntaxNode? VisitMethodDeclaration(MethodDeclarationSyntax node)
    {
        bool isWatched = methods == null || methods.Contains(node.Identifier.Text);
        if (!isWatched || (node.Body == null && node.ExpressionBody == null))
        {
            return base.VisitMethodDeclaration(node);
        }
        ExpressionSyntax argument = node.ParameterList.Parameters.FirstOrDefault() is { } first
            ? CastExpression(NullableType(PredefinedType(Token(SyntaxKind.ObjectKeyword))), IdentifierName(first.Identifier))
            : LiteralExpression(SyntaxKind.NullLiteralExpression);
        StatementSyntax report = Report("Entered", Literal(OwnerOf(node)), Literal(node.Identifier.Text), argument);
        BlockSyntax body = node.Body ?? AsBlock(node.ExpressionBody!.Expression, IsVoid(node.ReturnType));
        return node
            .WithExpressionBody(null)
            .WithSemicolonToken(default)
            .WithBody(body.WithStatements(body.Statements.Insert(0, report)));
    }

    public override SyntaxNode? VisitConstructorDeclaration(ConstructorDeclarationSyntax node)
    {
        if (!constructors || node.Modifiers.Any(SyntaxKind.StaticKeyword))
        {
            return base.VisitConstructorDeclaration(node);
        }
        string owner = OwnerOf(node);
        HashSet<string> members = MembersOf(node.Parent as TypeDeclarationSyntax);
        BlockSyntax body = node.Body ?? AsBlock(node.ExpressionBody!.Expression, isVoid: true);
        List<StatementSyntax> statements = [];
        foreach (StatementSyntax statement in body.Statements)
        {
            // Before each field or property of its own class that the constructor sets.
            if (statement is ExpressionStatementSyntax { Expression: AssignmentExpressionSyntax assignment }
                && AssignedName(assignment.Left) is { } name
                && members.Contains(name))
            {
                statements.Add(Report("Assigned", Literal(owner), Literal(name)));
            }
            if (statement is ReturnStatementSyntax) statements.Add(Report("Returned", Literal(owner)));
            statements.Add(statement);
        }
        statements.Add(Report("Returned", Literal(owner)));
        return node
            .WithExpressionBody(null)
            .WithSemicolonToken(default)
            .WithBody(body.WithStatements(List(statements)));
    }

    public override SyntaxNode? VisitFieldDeclaration(FieldDeclarationSyntax node)
    {
        if (!constructors || node.Modifiers.Any(SyntaxKind.StaticKeyword) || node.Modifiers.Any(SyntaxKind.ConstKeyword))
        {
            return base.VisitFieldDeclaration(node);
        }
        TypeSyntax type = node.Declaration.Type;
        SeparatedSyntaxList<VariableDeclaratorSyntax> variables = SeparatedList(node.Declaration.Variables.Select(variable =>
            variable.Initializer is { } initializer
                ? variable.WithInitializer(initializer.WithValue(Initialized(OwnerOf(node), variable.Identifier.Text, type, initializer.Value)))
                : variable));
        return node.WithDeclaration(node.Declaration.WithVariables(variables));
    }

    public override SyntaxNode? VisitPropertyDeclaration(PropertyDeclarationSyntax node)
    {
        if (!constructors || node.Initializer == null || node.Modifiers.Any(SyntaxKind.StaticKeyword))
        {
            return base.VisitPropertyDeclaration(node);
        }
        return node.WithInitializer(
            node.Initializer.WithValue(Initialized(OwnerOf(node), node.Identifier.Text, node.Type, node.Initializer.Value)));
    }

    /// <summary>`global::Watch.Initialized&lt;T&gt;("Owner", "name", value)`, with the declared type, so that `[]` keeps its type.</summary>
    private static ExpressionSyntax Initialized(string owner, string name, TypeSyntax type, ExpressionSyntax value) =>
        InvocationExpression(
                MemberAccessExpression(
                    SyntaxKind.SimpleMemberAccessExpression,
                    WatchName(),
                    GenericName(Identifier("Initialized")).WithTypeArgumentList(TypeArgumentList(SingletonSeparatedList(type.WithoutTrivia())))),
                ArgumentList(SeparatedList([Argument(Literal(owner)), Argument(Literal(name)), Argument(value.WithoutTrivia())])))
            .WithTriviaFrom(value);

    private static ExpressionStatementSyntax Report(string method, params ExpressionSyntax[] arguments) =>
        ExpressionStatement(InvocationExpression(
            MemberAccessExpression(SyntaxKind.SimpleMemberAccessExpression, WatchName(), IdentifierName(method)),
            ArgumentList(SeparatedList(arguments.Select(Argument)))));

    private static AliasQualifiedNameSyntax WatchName() =>
        AliasQualifiedName(IdentifierName(Token(SyntaxKind.GlobalKeyword)), IdentifierName("Watch"));

    private static LiteralExpressionSyntax Literal(string text) =>
        LiteralExpression(SyntaxKind.StringLiteralExpression, SyntaxFactory.Literal(text));

    /// <summary>
    /// The body of an expression-bodied member as a block. Tokens that the factory makes have no
    /// spaces, so the word `return` gets one, or it would run into the expression.
    /// </summary>
    private static BlockSyntax AsBlock(ExpressionSyntax expression, bool isVoid) =>
        Block(isVoid
            ? ExpressionStatement(expression)
            : ReturnStatement(Token(SyntaxKind.ReturnKeyword).WithTrailingTrivia(Space), expression, Token(SyntaxKind.SemicolonToken)));

    private static bool IsVoid(TypeSyntax type) => type is PredefinedTypeSyntax { Keyword.Text: "void" };

    /// <summary>The name that an assignment sets: `name` or `this.name`.</summary>
    private static string? AssignedName(ExpressionSyntax left) => left switch
    {
        IdentifierNameSyntax name => name.Identifier.Text,
        MemberAccessExpressionSyntax { Expression: ThisExpressionSyntax, Name: IdentifierNameSyntax name } => name.Identifier.Text,
        _ => null,
    };

    /// <summary>The fields and properties of an object that a class declares itself.</summary>
    private static HashSet<string> MembersOf(TypeDeclarationSyntax? type)
    {
        HashSet<string> names = [];
        foreach (MemberDeclarationSyntax member in type?.Members ?? [])
        {
            if (member.Modifiers.Any(SyntaxKind.StaticKeyword) || member.Modifiers.Any(SyntaxKind.ConstKeyword)) continue;
            if (member is FieldDeclarationSyntax field)
            {
                foreach (VariableDeclaratorSyntax variable in field.Declaration.Variables) names.Add(variable.Identifier.Text);
            }
            else if (member is PropertyDeclarationSyntax property)
            {
                names.Add(property.Identifier.Text);
            }
        }
        return names;
    }

    private static string OwnerOf(SyntaxNode node) =>
        node.Ancestors().OfType<BaseTypeDeclarationSyntax>().First().Identifier.Text;
}
