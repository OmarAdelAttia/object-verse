# Programming languages

What each programming language can do in ObjectVerse today, and what is planned. The brief plans 28 languages. Python, TypeScript, JavaScript and Java are offered. C# and C++ follow in phase 2, and the other 22 in phase 7 ([roadmap](../../ROADMAP.md)). How a language is added is decided in [ADR 0022](../decisions/0022-programming-languages.md), how JavaScript writes what it lacks in [ADR 0023](../decisions/0023-javascript-stand-ins.md), and how the Java programs are written and their classes watched in [ADR 0026](../decisions/0026-java-compact-files-and-watched-classes.md).

A language is **offered** only when it is complete: an adapter, the class and the programs of every open lesson, a variant of every text that depends on the language, in every locale, and its checks in CI. Until then the switch does not show it.

## What is verified

As of December 26, 2026. Each row says what is true for every open lesson, 2.1 to 8.1.

| Language | Version | Read-only examples | Verified examples | Compiled or type-checked | Executed | Editable | Execution traced |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Python | CPython 3.12 of Ubuntu 24.04 in CI | Yes: 7 classes and 40 programs | Yes: every program runs in CI and prints the output that its manifest names. A parity test runs the class and the simulation with the same actions | No. The programs carry type hints, but no type checker runs | In CI only | No | No |
| TypeScript | TypeScript 6.0.3, run by Node.js 24 | Yes: 7 classes and 40 programs | Yes, as for Python | Yes: `tsc` checks every program. A line that has to fail carries `@ts-expect-error`, so the compiler proves the refusal | In CI only | No | No |
| JavaScript | ECMAScript 2022 modules, run by Node.js 24 | Yes: 7 classes and 40 programs | Yes, as for Python. The parity tests load the classes of both TypeScript and JavaScript and give them the same actions | No: JavaScript has no types to check. A line that has to fail fails while the program runs, and its program prints the error that it catches | In CI only | No | No |
| Java | Java 25: Temurin 25.0.4+7, pinned in CI | Yes: the classes of the seven lessons in 23 files and 40 programs, the programs as compact source files. 37 run, and 3 are refused on purpose | Yes, as for Python. The parity tests give the same actions to runners in Java, which watch the classes with the class-file API of the JDK | Yes: `javac` compiles every program with every warning as an error. A program that has to fail is compiled on its own and fails with exactly the message on the page. What the code panel writes is compiled too | In CI only | No | No |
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

| Idea | Python | TypeScript | JavaScript | Java |
| --- | --- | --- | --- | --- |
| Private data (3.1, 4.1) | A leading underscore, `_balance`. Only a convention: any code can still reach it | `#balance` is private while the program runs. `private` is checked only by the compiler | `#balance`, private while the program runs | `private`, refused by the compiler and checked again by the Java Virtual Machine while the program runs |
| A helper for the subclasses only (5.1, 6.1) | A leading underscore, `_speed_up` | `protected`, checked by the compiler | No such keyword. Strict mode reserves the word `protected` and gives it no meaning, so a program cannot use it, not even as a name. A leading underscore, `_speedUp`, only asks other code to stay away | `protected`, which code in the same package can use as well |
| Read-only value (3.1) | A property without a setter | A getter without a setter | A getter without a setter. Writing to it throws a `TypeError`, because every module runs in strict mode | No properties: a private field and a method, `getBalance()`. The compiler refuses a write to the field from outside |
| Interface (4.1, 6.1) | A protocol, `class CoffeeMachine(Protocol)`. A type checker compares the members, and nothing checks them while the program runs | An `interface`. The compiler compares the members (structural typing), and the interface is gone in the running program | None. Strict mode reserves the word `interface` and gives it no meaning. A comment writes the contract, a class keeps it by writing the methods, and a missing one fails with a `TypeError` only when it is called | An `interface`, which a class has to name with `implements`, even when another class has the same methods. The compiler refuses a class that names it and lacks one of its methods |
| Calling the version of the class above (5.1) | `super().honk()`, also in the constructor | `super.honk()`, and `super(…)` in the constructor, which the compiler requires | `super.honk()`, and `super(…)` in the constructor. Creating an object whose constructor never calls it throws a `ReferenceError` | `super.honk()`, and `super(…)` in the constructor. A constructor without it begins with `super()`, which the compiler refuses when the class above has no constructor without parameters |
| Marking a method that replaces one above (6.1) | No mark | `override`, checked by the compiler | No mark | `@Override`, which lets the compiler check that the method replaces one |
| A declared type (6.1) | An annotation, `transfer: BankTransfer`, that a type checker reads | `const transfer: BankTransfer`, checked by the compiler | A comment, `/** @type {BankTransfer} */`, that editors can read and the program ignores | `BankTransfer transfer`, checked by the compiler |
| A name that refers to nothing (7.1, 8.1) | `None`. A call on it stops with an `AttributeError` | `null`. The compiler refuses the call | `null`. A call on it throws a `TypeError` while the program runs | `null`. The call compiles, and stops the program with a `NullPointerException` while it runs |
| Freeing an object that nothing reaches (7.1, 8.1) | CPython counts the references to each object and frees it as soon as none is left. Objects that refer to each other wait for its cycle collector | A JavaScript engine frees it when its collector runs | The same: the engine frees it when its collector runs | The Java Virtual Machine frees it when its garbage collector runs. No object is destroyed on command |

Each new language adds a column. Some of its rows are known already and have to be checked against its documentation in its milestone:

- **C#** has properties, and calls the class above with `base`, not `super`.
- **C++** copies an object on assignment unless the code asks for a reference or a pointer. It has no garbage collector: an object is destroyed at the end of its scope, or by the smart pointer that owns it. A call through a null pointer is undefined behavior, not an error that the program can report.

A sentence that is neutral today may hold only for the languages so far, such as one that names `super`. Every new language reads all neutral texts again and gives those that no longer hold a variant.
