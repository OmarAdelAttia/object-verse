# 0025: A learner finds the sources of the texts that they read

Accepted, 2026-12-26.

## Context

Since JavaScript joined Python and TypeScript (B-17a), the end of the concepts listed the sources of all three languages to every learner: 107 confirmed sources in seven lessons. A learner of Python found pages about the fields of JavaScript classes, and Java, C# and C++ would add their own.

The concepts already say which sources belong to which language. Where their texts differ, a concept cites its sources for each language, `{ "python": [...], "typescript": [...], "javascript": [...] }`, as [ADR 0022](0022-programming-languages.md) allows. Where their text is shared, it cites one list for all. Eleven sources are cited by no concept, because they support the quiz, the _Code_ tab, the limits of the comparison or the interview, and four of them concern only one or two languages.

## Decision

- **The list shows the sources that the concepts cite in the chosen programming language,** in the order of the references file. A source that a concept cites for every language is shown to everybody.
- **A source that no concept cites is shown to every learner, unless it names `languages`.** Only such a source may name them, each once and never all. A cited source follows its citations. The content tests check both.
- **The sources change with the texts.** `inProgrammingLanguage` keeps them with [`sourcesFor`](../../packages/educational-content/src/sources.ts), so the page shows the sources of the language whose texts it shows.
- **The [claim-to-source table](../curriculum/claims-and-sources.md) keeps every source,** and a test checks that each source of a lesson appears in its part of the table.

## Alternatives

- **The sources of the chosen language first, then the others.** A learner of Python would still find the pages about other languages, only lower.
- **`languages` on every source.** It would repeat for 56 entries of the references files what the citations already say, and the two would have to be kept in step.
- **The language of a source from its address,** such as docs.python.org for Python. A page about one language can support a sentence that is true in every language: in lesson 2.1, the Python tutorial and the TypeScript handbook support "a method is defined in a class and called on one object" for every learner. And the documentation of Java and C# supports general claims today, but would count as Java and C# once they are taught.

## Consequences

- A learner sees 71 of the 107 sources in Python, 74 in TypeScript and 75 in JavaScript. In lesson 2.1, a learner of Python sees 6 of 9, without the pages of MDN about memory, public class fields and the constructor.
- A source that a shared text cites stays visible to everybody, even when it documents one language, because it supports a sentence that holds in all of them.
- Java, C# and C++ (B-17) bring their sources in their own variants, and the lists of the other languages stay as they are.
- The new test of the table found two sources that it did not name: MDN on `extends` for lesson 5.1, and the Python reference on assignment statements for lesson 8.1. The second was cited by no concept either. It now supports the concept _Reference_ in Python, and both are in the table.
