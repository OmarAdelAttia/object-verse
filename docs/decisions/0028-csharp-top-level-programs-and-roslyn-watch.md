# 0028: C# programs use top-level statements, the compiler of the SDK checks them without a project, and Roslyn watches the classes

Accepted, 2026-12-31.

## Context

C# is the fifth language (B-17). [ADR 0022](0022-programming-languages.md) says how it is checked: every program runs in CI, warnings are errors, a program that the compiler refuses on purpose fails with the message that the lesson shows, and runners read one action per line. As for Java ([ADR 0026](0026-java-compact-files-and-watched-classes.md)), questions were open. How can a program stay as short as the others? How can the tests compile the 63 files of the lessons and the runners quickly and without the network? How can a runner see which methods ran, and in which order a constructor sets the fields? And what about shared texts that write Java's words, such as `super`?

## Decision

- **Programs are files with top-level statements,** [programs without `Main` methods](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/program-structure/top-level-statements), with the implicit `using` directives of a console project of .NET 10. The classes of a lesson are public classes in a file-scoped namespace of their own, one file each in a folder of that name, such as `Payments/Card.cs`. The classes of a transfer step follow the statements in the file of its program.
- **The compiler of the SDK checks every file without a project.** [`csharp.ts`](../../packages/language-adapters/test/csharp.ts) runs `csc.dll` of the SDK with C# 14, nullable reference types and the implicit usings, as a new console project sets them. [`-warn:9999`](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/compiler-options/errors-warnings) turns on every warning wave, `-warnaserror+` makes each warning an error, and the messages are in English, because the lessons quote them. The references are the reference assemblies of the SDK, so no package is restored and nothing is downloaded.
- **The runners watch the classes with Roslyn, the compiler's own libraries in the SDK.** [`Instrument.cs`](../../packages/language-adapters/test/csharp/Instrument.cs) parses each file of a lesson and writes a copy in which each watched method reports to `Watch` when it starts, and each constructor reports the fields and properties that it sets and when it returns. Each initializer of a field reports when it runs, because C# runs them ["immediately upon entry to the constructor and before the implicit invocation of the direct base class constructor"](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/classes#15113-instance-variable-initializers). The files that learners read stay unchanged. The tool is built once for each version of its source and shared by all test files.
- **Names follow the conventions of .NET,** as ADR 0027 spells them: methods and properties in PascalCase, private fields as `_camelCase`, interfaces with `I`. [A member cannot have the name of its class](https://learn.microsoft.com/en-us/dotnet/csharp/misc/cs0542), so Java's `Checkout.checkout` is `Cashier.Checkout`.
- **A word that a language writes differently is code in a shared text.** ADR 0027 spells only code, so a shared text writes `` `super` `` and the names of methods, such as `` `pay` ``, which C# shows as `base` and `Pay`. A term or a label that differs as a whole, such as the concept `super` or the program _Forgets super_, has a text for each language; `term` and `englishTerm` of a concept may vary as well.
- **CI installs the SDK 10.0.405** of the security release 10.0.16 from the site of Microsoft, checks the SHA-512 that the `releases.json` of .NET 10 lists for the archive, and puts it first on the path.

## Alternatives

- **A `Main` method in a class around every program.** Ceremony before the first idea of a lesson, which C# itself no longer needs.
- **`dotnet build` with a project for each program.** Restores packages, needs the network or a cache, and takes seconds for each program.
- **A weaver such as Fody or Mono.Cecil, or the profiling API.** A package with a supply chain of its own, or native code, for what the SDK brings.
- **Print statements in the lesson classes.** Learners would read lines that exist only for the tests.
- **`actions/setup-dotnet`.** Another action and its install script, where a few lines of the job download the archive and check it.

## Consequences

- All seven lessons are offered in C#: 40 programs in 63 files, 3 of them refused by the compiler on purpose. 9 runners with 2 shared classes and the instrument tool let the seven parity tests compare the C# classes with the simulations. The 727 tests of the language adapters take 22 seconds on the Mac of the project.
- The unit tests need the .NET SDK 10, and say so when it is missing.
- Dependabot updates the pinned actions, not the SDK. Version and checksum of CI are raised by hand, together with the SDK of the computers that run the checks.
- C++ remains (B-17). Its programs need a compiler of their own and a way to watch the classes.
