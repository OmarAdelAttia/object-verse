# 0022: Texts for the chosen programming language, and every language checked by its own tools

Accepted, 2026-12-25.

## Context

The brief names six programming languages for the start and 28 in all. Phase 2 adds JavaScript, Java, C# and C++ to Python and TypeScript ([backlog](../product/backlog.md), B-17).

Until now the lesson texts compared Python and TypeScript in one sentence, such as _`_pierce` in Python, `#pierce` in TypeScript_. 109 texts of the English lessons named a language that way, and 33 more spelled code of a language without naming it, such as `True`, `#speed` or `today = None`. Six languages in one sentence cannot be read, and a sentence about `_pierce` is wrong next to Java code. Three sentences of lesson 8.1 chose with `{language, select, python {…} other {…}}`, so with more languages, Java would get the sentence written for TypeScript.

Not every language has every feature. JavaScript has no interfaces. C++ copies an object unless the code asks for a reference, and frees objects without a collector.

## Decision

- **A text that depends on the language is written once for each language.** In a lesson file, a text is a string that is true in every language, or an object with one text for each language: `{ "python": "…", "typescript": "…" }`. The page shows the text of the chosen language. Each variant stands alone and explains its own language, not a comparison.
- **Texts stay neutral where the languages agree.** _Returns `True` when a cup came out, `true` in TypeScript_ becomes _tells whether a cup came out_. Only what really differs gets variants, so each new language needs as few texts as possible.
- **Tests keep it that way.** Every variant object names every offered language, and a string outside one names no programming language. In the files of the interface, every `{language, select, …}` has a branch of its own for every offered language.
- **A language is offered when it is complete,** as ADR 0008 decided for human languages: an adapter, the class and the programs of every open lesson, a text for every variant in every locale, and its checks in CI. `ProgrammingLanguageId` lists the offered languages, so the schema and the compiler find every gap.
- **One language for each milestone, closest first:** JavaScript, Java, C#, C++.
- **Every program runs in CI,** with the tools of its language, and prints what the manifest says. Compiled languages turn warnings into errors. A program that shows a compiler error is compiled and has to fail with that error, as `@ts-expect-error` does for TypeScript. A class of each language runs the scenarios of the parity tests. Runners in Java, C# and C++ read one action per line and write one line per state, because the standard libraries of Java and C++ have no JSON.
- **Versions:** Java 25 and C# 14 on .NET 10, the current versions with long-term support. C++20, because GCC 13, the compiler of Ubuntu 24.04, lacks parts of C++23 such as `std::print`. Each milestone pins its tools in CI, as the actions are pinned.
- **The switch becomes a list** (`<select>`), because six names do not fit in one row on a phone, and 28 do not fit anywhere. **The code of a language is loaded only when it is chosen.**
- **A [compatibility matrix](../curriculum/language-compatibility.md)** says for each language what is shown, verified, compiled, run, editable and traced, and which feature a lesson replaces with the closest idiomatic alternative.

## Alternatives

- **All languages in each sentence.** Unreadable, and most of it is about a language that the learner did not choose.
- **`select` in every sentence.** 125 texts with six branches each. Translators work in markup, and `other` hides a missing language.
- **One lesson file for each language.** Repeats the nine tenths of the texts that do not depend on the language, and the copies drift apart.
- **Facts about each language that all lessons share,** such as what happens when a method is missing. Fewer texts, but sentences put together from pieces are hard to translate. Possible later, if the same variant repeats in many lessons.
- **Running the examples in the browser.** Several megabytes per language. ADR 0011 stays.

## Consequences

- A learner reads one language at a time. A comparison of two languages in one sentence is gone. Languages side by side come with the programming laboratory in phase 3 ([roadmap](../../ROADMAP.md#phase-3-programming-laboratory)).
- Each new language costs an adapter, 47 files of code (a class and the programs of each of the seven lessons), its variant of 125 texts in every locale, runners and a step in CI. CI installs a JDK, the .NET SDK and a C++ compiler, and takes longer.
- The variants of a language need a reviewer who knows it. Like all reviews by people, that waits for the owner.
