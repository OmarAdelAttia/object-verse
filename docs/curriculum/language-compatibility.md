# Programming languages

What each programming language can do in ObjectVerse today, and what is planned. The brief plans 28 languages. Python and TypeScript are offered. Java, C++, C# and JavaScript follow in phase 2, and the other 22 in phase 7 ([roadmap](../../ROADMAP.md)). How a language is added is decided in [ADR 0022](../decisions/0022-programming-languages.md).

A language is **offered** only when it is complete: an adapter, the class and the programs of every open lesson, a variant of every text that depends on the language, in every locale, and its checks in CI. Until then the switch does not show it.

## What is verified

As of December 25, 2026. Each row says what is true for every open lesson, 2.1 to 8.1.

| Language | Version | Read-only examples | Verified examples | Compiled or type-checked | Executed | Editable | Execution traced |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Python | CPython 3.12 of Ubuntu 24.04 in CI | Yes: 7 classes and 40 programs | Yes: every program runs in CI and prints the output that its manifest names. A parity test runs the class and the simulation with the same actions | No. The programs carry type hints, but no type checker runs | In CI only | No | No |
| TypeScript | TypeScript 6.0.3, run by Node.js 24 | Yes: 7 classes and 40 programs | Yes, as for Python | Yes: `tsc` checks every program. A line that has to fail carries `@ts-expect-error`, so the compiler proves the refusal | In CI only | No | No |
| JavaScript | Planned next | No | No | No | No | No | No |
| Java | Java 25, planned | No | No | No | No | No | No |
| C# | C# 14 on .NET 10, planned | No | No | No | No | No | No |
| C++ | C++20 with GCC 13, planned | No | No | No | No | No | No |
| The other 22 | Phase 7 | No | No | No | No | No | No |

What the columns mean:

- **Read-only examples:** the page shows the code, with its marked parts and its output.
- **Verified examples:** a test runs each program and compares what it prints with the output on the page. The output on the page is never typed by hand.
- **Executed:** where the code runs. It runs in CI, never in the browser and never on a server of the app ([ADR 0011](../decisions/0011-no-code-execution.md)). The page shows the output that the program prints there, and the introduction of the example says that it comes from running the program.
- **Editable:** the learner can change the code. This comes with the programming laboratory of phase 3.
- **Execution traced:** the page follows a real run of the code. Not yet. The code view marks the part that the simulation ran, and the parity tests show that the class does the same as the simulation. That is a picture of the code, not a trace of it.

## Where the languages differ

The lessons do not pretend that every language has every feature. Where a feature is missing, the lesson shows the closest idiomatic alternative and its text for that language explains the difference.

| Idea | Python | TypeScript |
| --- | --- | --- |
| Private data (3.1, 4.1) | A leading underscore, `_balance`. Only a convention: any code can still reach it | `#balance` is private while the program runs. `private` is checked only by the compiler |
| Read-only value (3.1) | A property without a setter | A getter without a setter |
| Interface (4.1, 6.1) | A protocol, `class CoffeeMachine(Protocol)`. A type checker compares the members, and nothing checks them while the program runs | An `interface`. The compiler compares the members (structural typing), and the interface is gone in the running program |
| Calling the version of the class above (5.1) | `super().honk()`, also in the constructor | `super.honk()`, and `super(…)` in the constructor, which the compiler requires |
| A name that refers to nothing (7.1, 8.1) | `None`. A call on it stops with an `AttributeError` | `null`. The compiler refuses the call |
| Freeing an object that nothing reaches (7.1, 8.1) | CPython counts the references to each object and frees it as soon as none is left. Objects that refer to each other wait for its cycle collector | A JavaScript engine frees it when its collector runs |

Each new language adds a column. Some of its rows are known already and have to be checked against its documentation in its milestone:

- **JavaScript** has no interfaces and no types. A class keeps a promise by writing the methods, and a missing one fails only when it is called.
- **Java** has interfaces that a class has to name (`implements`), and no properties: a method such as `getBalance()` takes their place.
- **C#** has properties, and calls the class above with `base`, not `super`.
- **C++** copies an object on assignment unless the code asks for a reference or a pointer. It has no garbage collector: an object is destroyed at the end of its scope, or by the smart pointer that owns it. A call through a null pointer is undefined behavior, not an error that the program can report.

A sentence that is neutral today may hold only for Python and TypeScript, such as one that names `super`. Every new language reads all neutral texts again and gives those that no longer hold a variant.
