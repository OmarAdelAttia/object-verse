# 0027: The page spells the names in shared code for the chosen language

Accepted, 2026-12-26.

## Context

[ADR 0022](0022-programming-languages.md) writes a text once when it is true in every language. Many such texts contain code, such as _`checkout(payment, bill)` calls `payment.pay(bill)`_, and spell its names as TypeScript does. That was true in Python, TypeScript, JavaScript and Java, because the texts name members with one word, and all four spell such a name alike.

C#, the next language (B-17), spells methods, properties and local functions in Pascal case (`Pay`, `Brew()`) and private fields as `_cargo` ([identifier names](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/identifier-names)). It names interfaces with an `I` (`IPaymentMethod`, [names of interfaces](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/names-of-classes-structs-and-interfaces)) and reaches the base class with [`base`](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/base) instead of `super`. 126 of the shared English texts contain code, and so do their Arabic translations. The pictures also wrote five member names as TypeScript does, such as `pay(amount)` and `Ticket.fare`. `syntax.privateMember` received a spelled name and could not tell the field `_cargo` from the method `Pierce`.

## Decision

- **An adapter spells three kinds of names:** `identifier` for variables, `member` for methods, fields, properties and the functions of a program, and `interfaceName`. `privateMember(name, kind)` receives the neutral name and whether it is a field or a method. Python, TypeScript, JavaScript and Java spell members as they spell variables.
- **The manifest of each lesson lists the names that its shared texts write as code:** `names.members`, neutral as in `speed-up`, and `names.interfaces`. A shared text keeps writing them as TypeScript does.
- **The lesson page spells the code between backticks of every shared text** for the chosen language, and the word `super` as the adapter's `superWord`. A variant stays as it is written, because it is written for its language. Words in strings, names of classes and objects, and outputs such as `cash 5` stay as they are.
- **Tests:** every listed name is written in the code of every language as its adapter spells it, in the lesson itself or, for a name that a lesson borrows from another, in that one. Every name that a shared text calls or reaches through an object, `name(` or `.name`, occurs in the lesson's code of every language after spelling.

## Alternatives

- **A variant for each such text.** About 120 texts more in every locale for each new language, most of them different by one capital letter.
- **Marks in the texts, such as `{pay}`.** Translators would have to keep them intact in every sentence, and the texts would read worse in every language.
- **Spelling every word of the code.** It would also spell names of objects, such as `today`, and the outputs of programs.

## Consequences

- The four languages read as before. Nothing in the texts changed, only seven manifests gained their names.
- A new shared text that names a member needs the name in its manifest, otherwise the test of the code that it reaches fails.
- A future language with its own spelling, such as C#, Go or Visual Basic, needs only its adapter.
