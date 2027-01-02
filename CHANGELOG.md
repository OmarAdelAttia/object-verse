# Changelog

What changes for learners, instructors and developers. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org).

## 0.12.2 – not published yet

Built on January 2, 2027, with the updates of Dependabot's pull requests #4 and #7. A date follows when the version goes online.

### For developers

- i18next 27.2.16 replaces 27.2.15 (#4). A nested `$t()` now reads the values of its options `defaultValue` and `joinArrays` as text, which closes a way to inject placeholders. The app uses neither option and no nesting
- The tools of #7: Vite 8.4.6 with Rolldown 1.6.0, `@vitejs/plugin-react` 6.4.0, stylelint 18.3.0, typescript-eslint 8.77.0, lint-staged 17.7.1 and globals 17.15.1. They fix bugs, and stylelint finds redundant longhand properties for `border` too, of which the styles have none
- With the new Vite and Rolldown the start page needs 0.2 KiB more script, in English and in Arabic, and six lessons need 0.1 to 0.2 KiB less after it, in one language or both. The code of the app did not change ([sizes](docs/performance/budgets-and-results.md#downloads))
- Dependabot no longer offers Sass 2 and intl-messageformat 13, which Vite 8.4 and `i18next-icu` 2.7 do not accept ([ADR 0018](docs/decisions/0018-versions-and-supply-chain.md)). Its pull requests #5 and #6 for them stay open until the owner closes them, because that needs a sign-in on GitHub

## 0.12.1 – not published yet

Built on January 1, 2027, so that the sources of each lesson hold every page and section that its claims cite, and so that the list of sources in a lesson names each section. Every passage that it adds or completes quotes its page word for word. A date follows when the version goes online.

### For learners

- All seven lessons list the sections that their statements rest on: 46 sources are new, 30 are corrected or completed, and two give way to others. 36 of the new ones are sections that the claims linked without a source at exactly that address, eleven of them on pages that the sources of their lessons lacked (B-68, CS32 of the [review of C#](docs/reviews/phase-2-csharp-review.md)), and one is the section about `protected` of the TypeScript handbook, which claim 13 of lesson 6.1 named only in words
- Lesson 2.1 names the section of the Python tutorial, the Python data model and the TypeScript handbook that each statement rests on, in 14 new sources and in place of one that stood for the whole handbook page. Its passages of the Python tutorial, the data model, the Java tutorials and MDN had summed up their pages in our own words, and now quote them
- Passages now say what their statements need: that the implicit accessor of a Java record returns the value of its field, that a Java class that is not abstract writes the methods of its interfaces, that a C# class also implements the base interfaces of its interface, that a member lookup in C# includes inherited members, and that C# binds at compile time when no `dynamic` is involved
- The claims of lesson 7.1 no longer say that a subclass of a class realizes its interface too, which the lesson does not say. The claims of lessons 5.1 and 6.1 link JLS 6.6.2, and lesson 6.1 quotes JLS 8.1.5 in the edition for Java SE 25, as the other lessons do, instead of that for Java SE 21
- The claims give the section of the C# page about records its current name, "Positional syntax for property and field definition"
- AI agents that audited the older passages found 17 that did not say everything that their rows attribute to them. The new sections of lesson 2.1 answer six of them, and the completed passage of JLS 8.1.5 in lessons 4.1 and 6.1 a seventh. For the other ten, 13 passages are completed word for word, and where a row needs another sentence of its page, a new source quotes it: the "property lookup" form of `super` in JavaScript and the method resolution order of `super()` in Python, the underscore convention of JavaScript in lessons 5.1 and 6.1, that a JavaScript program can neither destroy an object nor start the garbage collection, that the C# runtime looks for an overriding member, that `base` also picks a constructor of the base class, that private and static methods of Java cannot be overridden, the postcondition of a contract, the error of a C# default constructor without a fitting constructor above, the operators of Java on references, and the warning of C# for a hidden method
- In lessons 5.1 and 8.1, six texts cited no page of their own language: the method lookup of lesson 5.1 for TypeScript, JavaScript and Java cited only the Python tutorial, its overriding for JavaScript pages about Python and TypeScript, and the alias of lesson 8.1 for TypeScript and JavaScript two pages about Python. Each now cites pages of its own language: MDN for the prototype chain, `extends` and comparing objects, and JLS 15.12.1, 15.12.2.1 and 15.12.4.4 for the method lookup of Java. The texts about overriding for Python and TypeScript no longer cite the pages of the other language
- Texts that gave several languages one rule, or left out part of the rule of their own, now say what each language does. In Java and C# a class also counts as a coffee machine or a way to pay when it names an interface that extends the contract. Only code inside an interface can call its private methods, not a class that implements it. The fifth question of lesson 4.1 explains for each language why private methods are no answer: Python has only the underscore convention, an interface of TypeScript cannot declare a private member, and JavaScript keeps a `#` method inside its class. In lesson 5.1 the method lookup is explained with the prototype chain in TypeScript and JavaScript and with the compiler and the run time in Java, instead of the words of the Python tutorial, and in lesson 2.1 the C# text says that a member without `this` means `this.Member` inside methods and constructors, not everywhere in the class
- The list of sources at the end of the concepts names the section of each page too, as in "The Python Tutorial: Classes, 9.3.2 Class Objects", so that two links of the list never share a name. Passages with the same page and section share one link: lesson 7.1 lists the table of UML shapes once instead of six times, and lessons 5.1 and 8.1 list once each section that two of their passages quote. Where passages quote different parts of a section, such as the example with integers in the Python FAQ, each part keeps a link and a name of its own. A long word of a name, such as `@typing.runtime_checkable`, breaks at the end of a line, so that the list stays inside a phone with large text

### For developers

- `sourceName` and `sourceLinks` in `packages/educational-content` name the links of the list and give each section one. A test of the content refuses two links of one name in the list that a learner of any programming language sees
- A test of the content refuses a link of the claims for which no source of its lesson has exactly that address, also when another section of the same page has one, and a row that rests on the source of a claim of another lesson without linking it. Until now the tests checked only the other direction, that every source has its row in the claims
- Two reference pictures changed on each platform: the sources in dark Arabic on a phone and on a desktop

## 0.12.0 – not published yet

Built on December 31, 2026, with C# as the fifth programming language. A date follows when the version goes online.

### For learners

- Every lesson offers its code in C# too: the list shows Python, TypeScript, JavaScript, Java and C#, and the classes, the programs, the explanations of _Developer_ mode, the parts of the code, the questions, their answers and the interview questions follow the choice
- The programs are top-level statements of C# 14, without a `Main` method. The classes of a lesson are in files of their own, in a namespace of their own, and the code step shows the file that holds the part you chose
- In C#, the code in every sentence is spelled as C# writes it: methods and properties with a capital letter, `IPaymentMethod` for an interface, and `base` where the other languages write `super`. Names of the code are written as code in the sentences of lessons 4.1 to 7.1 in every language, and the verb _to pay_ stays a word
- Where C# behaves differently, the texts say what C# does: a method replaces an inherited one only when it is `virtual` above and `override` below, the balance and the money are properties whose `set` accessor is private, an `int` variable holds its own number, every class derives from `object`, a class names its interface after a colon, and the initial values of the fields of a subclass are set before the constructor of its base class runs
- Where the compiler of C# refuses a line, the code shows its message under "The compiler refuses it", as for Java
- In Arabic, the name `C#` keeps its sign after the letter, in the list of languages, in the message about code that could not be loaded and in every text
- Texts that were wrong before C# came are repaired. In Java the checkout of lesson 6.1 is "The method checkout", lesson 7.1 says that a class realizes the interface with `implements`, lessons 4.1 and 6.1 say that a subclass of a coffee machine or of a way to pay is one too, the simple record of lesson 3.1 is a `record`, and the recap of lesson 8.1 says that each `int` variable holds a number of its own. In Python, TypeScript and JavaScript an answer of lesson 3.1 says that assigning to the balance needs a setter. In every language, lesson 8.1 says that a variable that stands for an object refers to it, lesson 7.1 that the house makes its rooms when it is built, and the note under the code that the tests run the code of every language
- The radio station that the laboratory of lesson 6.1 adds now joins the playlist of the program in Java too, whose playlist could not grow before, and in C#
- A heading within a step shows code, as "Whose `play`?" in lesson 6.1 does. The tag of a method that the truck adds reads "added" instead of "new"

### For instructors

- [Claims and sources](docs/curriculum/claims-and-sources.md) for the C# texts of all seven lessons: 45 new statements, 215 in all, 57 of which name C#. The lists of sources grew from 166 to 243, with the C# language reference and the C# specification, read from December 26 to 31, 2026. Where the lessons say what the compiler does, the SDK 10.0.405 confirmed it. A learner of C# sees 118 of the 243 sources, and a learner of another language two fewer than before, because two pages about C# that no text cited are now shown to C# learners only
- [ADR 0027](docs/decisions/0027-names-spelled-for-the-language.md) says how the page spells the names of shared code for each language, and [ADR 0028](docs/decisions/0028-csharp-top-level-programs-and-roslyn-watch.md) why the programs are top-level statements and how the tests watch the C# classes
- The [compatibility matrix](docs/curriculum/language-compatibility.md) has a row and a column for C#
- The [review package](docs/curriculum/review-academic.md) asks to read each lesson with C# too. The [translation review](docs/curriculum/review-translation-ar.md) lists the terms of C# and asks about «يُعلَّب» for boxing and «دالة الكتابة `set`» for a `set` accessor
- In English and Arabic, 188 texts have a text for each language, 20 more than before
- The [review](docs/reviews/phase-2-csharp-review.md) is a self-review by AI, with a second reading of every C# text by three more AI agents, whose 21 findings a fourth tried to refute. No person has reviewed it. Two low findings stay open: each lesson downloads the texts and sources of every language (B-67), and eight statements of the claims cite pages that the sources of their lessons lack (CS32), which the next fix adds

### For developers

- `csharpAdapter` in `packages/language-adapters`, with its grammar, which tells a type from a member by its place, and its spelling of members, private fields and interfaces. `ProgrammingLanguageId` names `csharp`. `spellCodeInText` spells the code between backticks of a shared text for each language
- 63 files of C# in `content/code-examples`: the classes and 40 programs of the lessons. `examples.test.ts` compiles them with the compiler of the SDK, C# 14, nullable reference types and every warning wave as errors, without a project, and runs each. The 3 that a lesson shows refused must fail with exactly that message
- Nine runners in C# and two shared classes let the seven parity tests compare the C# classes with the simulations. `Instrument.cs` writes watched copies of the classes with Roslyn, and the tools are built once in a folder named after a hash of their sources
- Two tests of `examples.test.ts` refuse a name of the manifest written as a word in a sentence, and a new test puts the line of the laboratory of lesson 6.1 into the program of every language
- `isolate` and `useLeftToRight` in `apps/web/src/i18n/bidi.ts` keep text that runs from left to right in one piece in Arabic, and the test of the dictionaries refuses a `C#` or `C++` without U+200E in an Arabic text
- The unit tests need the .NET SDK 10 and name it when it is missing. CI downloads the SDK 10.0.405 from Microsoft and stops unless the SHA-512 is the one that Microsoft lists for the archive
- 238 more unit tests, 1,772 in all, and 6 more browser tests, 576 in all. The journeys of the bank and of the vehicles end in C#, and the code step of every lesson is checked in C# at 320 pixels in English and Arabic
- One new reference picture on each platform, the class of lesson 2.1 in C#. Eight changed on each platform: the note under the code in the six pictures of _Developer_ mode, the tag of the vehicles, `super` as code in the tickets, `play` as code in the media player, and keywords of TypeScript that were colored on December 25
- The start page grew by 0.9 KiB of script, for the adapter of C# and for keeping the names of the languages in one piece in Arabic. Each lesson after the start page grew by 1.7 to 6.6 KiB in English and by 1.6 to 7.0 KiB in Arabic, most of it for the texts and sources of C#, which every learner downloads, and 0.4 to 0.5 KiB for the manifests of the code and the shared code that spells the names. The code of C# comes only to a learner who chooses it ([sizes](docs/performance/budgets-and-results.md#downloads))

## 0.11.1 – not published yet

Built on December 31, 2026, to clear three advisories that were published after 0.11.0. A date follows when the version goes online.

### For developers

- minimatch 11.0.31 and @isaacs/nonrecursive-glob-match 1.1.14 replace 11.0.18 and 1.1.9, which have three moderate advisories: [GHSA-p9q2-3w37-w9wr](https://github.com/advisories/GHSA-p9q2-3w37-w9wr), and [GHSA-69rp-mmxg-f33g](https://github.com/advisories/GHSA-69rp-mmxg-f33g) for both packages. Only ESLint and typescript-eslint use them, so the app does not change. Both versions are more than two days old and were published with provenance by a trusted publisher, so the lockfile passes the supply-chain rules of pnpm, and `pnpm audit` finds no known vulnerability again

## 0.11.0 – not published yet

Built on December 26, 2026, with Java as the fourth programming language. A date follows when the version goes online.

### For learners

- Every lesson offers its code in Java too: the list shows Python, TypeScript, JavaScript and Java, and the classes, the programs, the explanations of _Developer_ mode, the parts of the code, the questions, their answers and the interview questions follow the choice
- The programs are compact source files of Java 25, `void main()` with `IO.println`, without a class around them. The classes of a lesson are in files of their own, and the code step shows the file that holds the part you chose
- Where the compiler of Java refuses a line before the program runs, the code shows its message under "The compiler refuses it", and the captions say that the program never runs: the write of the balance in lesson 3.1, the missing step in lesson 4.1, and the bus that forgets `super` and the car that cannot load in lesson 5.1
- _Developer_ mode writes each name as the language declares it, `Truck truck` in Java, in every lesson
- In TypeScript, the captions of the missing step in lesson 4.1 and of the car that cannot load in lesson 5.1 now say that the compiler refuses the call before the program runs, as the concepts of both lessons say. Since December 22 and 24 they said that the program stops
- A long output wraps below its label in every language, also on a phone, instead of running under the panel beside it

### For instructors

- [Claims and sources](docs/curriculum/claims-and-sources.md) for the Java texts of all seven lessons: 36 new statements and twelve that now name the check of Java too. The lists of sources grew from 108 to 166, with the Java Language Specification and the API of Java SE 25, read on December 26, 2026. Where the lessons say what the compiler does, `javac` 25.0.4 confirmed it. A learner of Java sees 100 of the 166 sources
- [ADR 0026](docs/decisions/0026-java-compact-files-and-watched-classes.md) says why the programs are compact source files and how the tests watch the Java classes
- The [compatibility matrix](docs/curriculum/language-compatibility.md) has a row and a column for Java
- The [review package](docs/curriculum/review-academic.md) asks to read each lesson with Java too. The [translation review](docs/curriculum/review-translation-ar.md) asks about «المترجم» for the compiler, which can also mean a person who translates
- In English and Arabic, 168 texts have a text for each language, 38 more than before. Java shares 27 of them with TypeScript, 20 of these with JavaScript as well and 3 with Python, and 141 are its own

### For developers

- `javaAdapter` in `packages/language-adapters`, with its grammar and its syntax. `ProgrammingLanguageId` names `java`. Every adapter spells a typed name (`typedName`) and the clause of a base class after it (`extendsClause`)
- 63 files of Java in `content/code-examples`: the classes and 40 programs of the lessons. `examples.test.ts` compiles them with every warning as an error and runs each. A program that a lesson shows refused has `compilerError` in its manifest and must fail with exactly that message
- Nine runners in Java and two shared classes let the seven parity tests compare the Java classes with the simulations. `Watch.java` watches the methods and constructors through the class-file API of the JDK. The code that a panel writes is compiled too
- `LanguageCode.classFiles` holds one file for each class, and `classFileWith` finds the file of a part
- The unit tests need the JDK 25 and name it when it is missing or older. CI installs Temurin 25.0.4+7 through `actions/setup-java`, pinned to its commit, and stops when the signature of the download does not verify
- 140 more unit tests, 1,534 in all, and 6 more browser tests, 570 in all. The journeys of the checkout and of the research laboratory end in Java, and the code step of every lesson is checked in Java at 320 pixels in English and Arabic. Every table of tests that lists the languages has a row for Java, or a test of Java beside it
- One new reference picture on each platform, the class of lesson 2.1 in Java. On macOS the assembly laboratory in developer mode differs in ten pixels, because the label of each player became one run of text. Its text and layout are the same
- The start page grew by 0.5 KiB of script for the adapter of Java. Each lesson after the start page grew by 1.2 to 4.6 KiB in English and by 1.3 to 5.0 KiB in Arabic, for the texts and sources of Java, which every learner downloads. The code of Java comes only to a learner who chooses it ([sizes](docs/performance/budgets-and-results.md#downloads))
- The backlog has B-67, the texts and sources of the chosen language only

## 0.10.0 – not published yet

Built on December 26, 2026, with the sources of the chosen programming language (B-66). A date follows when the version goes online.

### For learners

- The sources at the end of the concepts are those of the texts in the chosen programming language. A learner of Python no longer finds the pages of MDN about the fields of JavaScript classes, and sees 71 of the 107 sources of the seven lessons, a learner of TypeScript 74 and a learner of JavaScript 75. A source that supports a text shared by all languages is shown to everybody

### For instructors

- The [claims and sources](docs/curriculum/claims-and-sources.md) keep every source, and a test now checks that each source of a lesson appears in its part of the table. It found two that the table did not name: MDN on `extends` in lesson 5.1, and the Python reference on assignment statements in lesson 8.1, which no concept cited either. The second now supports the concept _Reference_ in Python, and both are in the table. No text of a lesson changed
- [ADR 0025](docs/decisions/0025-sources-of-the-chosen-language.md) gives the rule, and the [lesson format](docs/curriculum/lesson-format.md#the-lesson-template) says when a source needs `languages`

### For developers

- `sourcesFor(concepts, references, language)` in `@objectverse/educational-content` keeps the sources of one language, in their order. `inProgrammingLanguage` applies it, so `LessonData.references` holds the sources of the chosen language and `LessonSource.references` all of them
- A reference may name `languages`, but only when no concept cites it. Three do: the Python page on `AttributeError` in lesson 4.1, MDN on memory management in lesson 2.1, and the TypeScript handbook on `protected` in lesson 5.1
- 18 more unit tests, 1,394 in all: the choice of the sources for each language, and two content tests for each lesson, one for the table and one for `languages`. The test of the sources on the page now chooses JavaScript. 7 faults were put into the code and the content on purpose, such as showing every source again, ignoring `languages`, or removing a source from the table. Each made at least one of the new tests fail
- Two changed reference pictures on each platform, the concepts of lesson 2.1 in dark Arabic, which list 6 sources instead of 9
- J11 of the [review of JavaScript](docs/reviews/phase-2-javascript-review.md) is repaired

## 0.9.0 – not published yet

Built on December 26, 2026, with a list of programming languages and the code of the chosen language only (B-65). A date follows when the version goes online.

### For learners

- The programming language is chosen from a list instead of a row of buttons: on the start page, above the code of a lesson, in the quiz and in the step _Try a new example_. A list has room for the 28 languages that the brief names. The speed of the timeline is a list of the same kind
- A lesson downloads the classes and programs of the chosen language only. Another language arrives when it is chosen, and until then the lesson keeps showing the language before, with the texts about it, so the code and its explanation never disagree
- When the code of a language does not arrive, a note under the list says so, names the language that the lesson still shows and offers a button that tries again. While no language has arrived, the note stands where the code would be. A status message tells screen readers the same, once for the page

### For instructors

- No text of a lesson changed. The [architecture overview](docs/architecture/overview.md#how-a-page-is-loaded) says when the code of a language is downloaded, and [ADR 0024](docs/decisions/0024-code-of-the-chosen-language.md) why a lesson waits for it before its texts change

### For developers

- `codeExamplesPlugin` in `apps/web/codeExamples.ts` offers the code of each lesson in each language as one module, `virtual:code-examples/<lesson>/<language>`. It accepts only names made of lowercase words, so neither the build nor the dev server reads outside `content/code-examples`
- `createCodeExamples(manifest, languages)` takes one `() => import(…)` for each language from the `examples.ts` of a lesson. It fetches a language once, keeps it, forgets a failed attempt, and reads every file of the manifest when the language arrives, so a missing file shows at once
- `useCodeToShow` decides which language a lesson shows. The parts of the page take the code from `useLessonCode()` and the language of their texts from `useLanguageAdapter()`, which follow the shown language instead of the preference. The router fetches the chosen language with the lesson, so a page opens with its code
- New components: `Select`, `CodeArrival` and `LessonLanguageSwitch`. `LanguageSwitch` is now the plain list, so the start page does not load what only lessons need
- 29 more unit tests, 1,376 in all, among them the plugin, every lesson fetching its code on request, the shown language, and the note. Browser tests in Chromium, Firefox and WebKit check that only the chosen language travels and that a language that does not arrive is reported and comes on a second try. 16 faults were put into the code on purpose, such as fetching every language, ignoring the button that tries again or reading outside the folder of the code, and each made at least one of the new tests fail
- Two new reference pictures on each platform, the class of lesson 2.1 in JavaScript and the note when the code does not arrive, and eight changed ones, where the list replaces the buttons
- While it was built, a test found that a second attempt after a failed first one would have left a lesson waiting for ever. A first version made a file of every class and program, which made each lesson 1.1 to 2.3 KiB bigger. Both were repaired before the commit
- Each lesson after the start page changed by −0.2 to +0.6 KiB of script. The start page got 0.6 KiB more, in English and in Arabic, because the helper that preloads files is now a file of its own ([sizes](docs/performance/budgets-and-results.md#downloads))
- J9 and J10 of the [review of JavaScript](docs/reviews/phase-2-javascript-review.md) are repaired

## 0.8.0 – not published yet

Built on December 26, 2026, with JavaScript as the third programming language. A date follows when the version goes online.

### For learners

- Every lesson offers its code in JavaScript too: the switch shows Python, TypeScript and JavaScript, and the classes, the programs, the explanations of _Developer_ mode, the parts of the code, the questions, their answers and the interview questions follow the choice
- Where JavaScript lacks a word that a lesson teaches, the text says what stands in for it and that nothing in the language checks it: a comment for the contracts of lessons 4.1 and 6.1, an underscore for the helpers of the subclasses in lessons 5.1 and 6.1, and a JSDoc comment for the declared type in lesson 6.1. Where TypeScript shows an error of its compiler, JavaScript shows `// throws TypeError`, and its program proves it
- Two texts of lesson 5.1 were wrong in every language and are corrected: `brake` sets the speed itself and does not use the helper, and both private fields of `Vehicle` are named, not only the speed
- The code view colors the TypeScript words `extends`, `function`, `instanceof`, `of`, `override`, `protected`, `type` and `void`, and shows `super` like `this`
- With the largest text on a phone, every row of a segmented control fills it: the switch of the language, the display settings and the ways to pay in lesson 6.1

### For instructors

- [Claims and sources](docs/curriculum/claims-and-sources.md) for the JavaScript texts of all seven lessons: six new statements, eight more that now also say what JavaScript does, and 26 whose sources or checks now include it. The lists of sources have ten new entries: nine pages of MDN, JSDoc and the TypeScript handbook read on December 26, 2026, and the page of MDN on the prototype chain, which lesson 6.1 already used. Where the lessons say what Node.js does, Node.js 24 confirmed it
- [ADR 0023](docs/decisions/0023-javascript-stand-ins.md) says what the lessons write where JavaScript has no interface, no `protected`, no `override` and no declared type, and why
- The [compatibility matrix](docs/curriculum/language-compatibility.md) has a row and a column for JavaScript
- The [review package](docs/curriculum/review-academic.md) asks to read each lesson with JavaScript too, and has a question about the stand-ins of JavaScript in lessons 4.1, 5.1 and 6.1. The [translation review](docs/curriculum/review-translation-ar.md) asks about the Arabic words for them
- In English and Arabic, 130 texts have a text for each language. JavaScript shares 71 of them with TypeScript and 3 with Python, and 56 are its own

### For developers

- `javascriptAdapter` in `packages/language-adapters`, with its grammar and its syntax. `ProgrammingLanguageId` names `javascript`, so the schema and the compiler find every text that lacks it
- 47 files of JavaScript in `content/code-examples`: a class and the programs of each lesson, as ES modules. `examples.test.ts` runs each of them with Node.js and compares the output with the manifest
- Every parity test loads the JavaScript classes too. The tests of lessons 4.1 and 6.1 compare each contract that a JavaScript program writes as a comment, also in one line in a short program, with the interface of the same program in TypeScript, and the tests of the code panels run the line that JavaScript refuses
- Each adapter spells the code that the pictures show, through `syntax` of `LanguageAdapter`, so no picture asks for the language any more
- The journeys of the bank, the vehicles and the assembly laboratory read the code in TypeScript and then in JavaScript and answer the quiz with the texts for JavaScript, and the journey of the preferences switches to JavaScript
- Eleven reference pictures changed on each platform: the third choice of the switch, a row of the checkout that fills its control, and two new sources at the end of lesson 2.1 in Arabic
- The backlog has B-65, a list of languages that loads only the code of the chosen one, before Java, and B-66, the sources of the chosen language

## 0.7.0 – not published yet

Built on December 25, 2026, with the lesson _Names and objects_, the first part of the memory visualizer. A date follows when the version goes online.

### For learners

- Lesson _Names and objects_ in nine steps and about 20 minutes: labels on jars, prediction, a label that moves, a jar that nobody can find and a measurement, terms, code, time travel, a new example with a shared document, quiz
- In a research laboratory, labels on a board point to jars on a shelf. A second label points to the same jar, and a reading added through one label shows through the other, because there is only one jar
- A label that moves to a new sample leaves its jar to the other labels. A jar that no label points to any more can never be found again, and the lab clears it away
- A measurement brings a small board of its own, whose label Sample points to the same jar. The lab waits until it is finished, and then the board goes with its label, while the reading stays in the jar
- A request through a label that points to no jar changes nothing and says why
- In _Developer_ mode the boards are frames on the call stack and the shelf is the heap: `backup = today` binds a second name and copies nothing, `today = Sample()` binds the name to a new object and leaves the old one as it was, and `measure(today)` runs in a frame of its own. The caption says what each language does: Python stops with an `AttributeError` at a name that refers to `None`, TypeScript does not compile such a line, CPython frees most objects that nothing reaches at once, and a JavaScript engine when its collector runs
- An arrow runs from each label to its jar, also from right to left in Arabic and on a phone, and every label says the same in words
- Nine terms, where the comparison with labels and jars stops being true, when two names should share one object, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic
- In lesson _Object relationships_ the plot and the team stand side by side when the picture is wide enough. Both parts of its new example show the same library: a novel recycled in one part is gone in the other, a library closed in one part is closed in the other, and each button keeps the focus after a press and says so when its whole is gone already
- In _Developer_ mode the doc comments `/** … */` of the TypeScript programs are shown in the gray italics of every other comment, instead of colored as code
- _Start the lesson over_ also starts the new example of every lesson over: the fare of the tickets, the playlist of the player, the library and the documents return to their first state, and so do the meter and the lamp when the learner starts over on that step
- Every explanation that depends on the programming language is written for the chosen one alone. Switching between Python and TypeScript changes the explanations of _Developer_ mode, the parts of the code, the questions, their answers and the interview questions with the code, and no sentence compares the two any more. The start page no longer names the languages

### For instructors

- Lesson 8.1 in the [review package](docs/curriculum/review-academic.md), with twelve questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with nine new rows of terms and six more uncertain points
- [Claims and sources](docs/curriculum/claims-and-sources.md#lesson-81-names-and-objects) of lesson 8.1: 16 statements, 12 with the passage that was read, 4 checked by running the programs, and five simplifications made on purpose
- Labels on jars as the [analogy](docs/curriculum/analogies.md) of a reference, a small board for a call frame and a jar that no label points to for an unreachable object, and where each stops being true
- Lesson 8.1 already shows one call with a parameter and an object that nothing reaches, which the plan gives to lessons 8.2 and 8.4, because the visualizer needs both to show what a name is ([curriculum](docs/curriculum/curriculum.md#module-8-memory-and-object-lifecycle))
- The [manual checklists](docs/accessibility/manual-checklists.md) have a path through the labels and the jars, with rows for NVDA, zoom, reduced movement, high contrast, Arabic and reflow, and the [demo script](docs/demo-script.md) a part of three minutes for the seventh lesson
- The library of lesson 7.1: its two parts now tell what each button changes, and when its whole is gone already. The [translation review](docs/curriculum/review-translation-ar.md) has one more uncertain point about them, and row 32 of the [manual checklists](docs/accessibility/manual-checklists.md) reads the new sentence
- In all seven lessons, the 109 English texts that compared Python and TypeScript and the 33 that wrote their code without naming the language now have a text for each language, or became true for both ([ADR 0022](docs/decisions/0022-programming-languages.md)). The [compatibility matrix](docs/curriculum/language-compatibility.md) says what each language offers and where they differ. The [review package](docs/curriculum/review-academic.md) asks to read each lesson in both languages, and the [translation review](docs/curriculum/review-translation-ar.md) has a point about the Arabic texts

### For developers

- `MemoryEngine` in `packages/simulation-engine`, with code and sentences for every request. A sample that no name leads to any more leaves the state in the same step, and the outcome names it, so that the picture can draw its exit
- `ArrowLayer` in `features/visualizer` draws arrows between the parts of a picture, measured from the layout of the page, so that they point to where a part comes to rest while it still arrives, in both directions of writing and along the end of the line on narrow screens ([ADR 0021](docs/decisions/0021-arrows-measured-from-the-page.md))
- The shared statements write a second name for a name that exists already, `backup = today;` in TypeScript (`alias` with `isAssignment`)
- A parity test of the labels and jars in Python, in TypeScript and in the simulation. In Python its runner holds only weak references, so it compares the step in which CPython frees a sample, and it reads the frame of the running `measure`. It also proves how each language reacts to a request through a name that leads to nothing
- A test of the dictionaries refuses an unquoted `#` right before an argument inside a plural, where ICU reads it as the count
- The journey through the lesson, a keyboard test, automatic accessibility checks of the states that appear after an action, tests of the geometry of the arrows, and the lesson in the budgets
- Reference pictures of the laboratory on a phone and a desktop, in dark Arabic, in developer mode, a label without a jar, the waiting lab in the colors of the system, the documents, four frames of a label that moves, two of a reading, five of a measurement and two with reduced movement: 143 for each platform. The start page and the roadmap changed, because they name seven open lessons, and so did the two pictures that show one of them behind a dialog or a loading page
- [Storyboards 25 to 29](docs/animations/storyboards.md#storyboards-of-version-07), and the backlog items B-57 to B-62 for what the lesson found in earlier lessons and left for later
- A test of the styles compiles every Sass module and refuses a rule inside a container query that styles the container itself, which never applies. It found the stage of lesson 7.1, whose columns are now a layout of their own inside the container
- The library of lesson 7.1 is one store for both parts, as the documents of lesson 8.1 are, and [storyboard 24](docs/animations/storyboards.md#24-the-same-question-with-a-book-and-a-library) describes it as built. The drivers of the browser tests find the whole stage of lessons 7.1 and 8.1 in one place, so that a change of its layout is repaired once. Fourteen reference pictures of lesson 7.1 changed on each platform
- The tokenizer of TypeScript colors block comments. The code view colors one line at a time, so a test of the content refuses a block comment over several lines in any program. Two reference pictures changed on each platform, the checkout and the research laboratory in developer mode, because the other pictures of code show Python or a part without a doc comment
- `createTransferStore` makes the store that both parts of a new example share, and returns it to its first state when the round of the session grows, also in another tab. `TransferStep` mounts its pictures again with each round. A test of each lesson starts it over on the step _Try a new example_, and a test of two tabs starts it over from the other one
- A text of a lesson is a string or `byLanguage(text)`, one text for each id of `PROGRAMMING_LANGUAGE_IDS`. `LessonFile` is the file and `Lesson` its texts for one language, which `inLanguage` chooses. The loader returns a `LessonSource`, and `LessonPage` keeps the texts of the chosen language with `inProgrammingLanguage`, again when the learner switches ([ADR 0022](docs/decisions/0022-programming-languages.md))
- The journeys in the three browsers run inside the Playwright image of the visual job, which brings the browsers and the system packages that they need. Installing them from the mirrors of Ubuntu once took 13 minutes, and GitHub cancelled the job in WebKit. `scripts/visual-linux.sh` refuses two different images in `ci.yml`
- Both jobs in a container start it with `--init`. The first process of a container job is otherwise `tail`, which never collects a process that ended. The preview server that the journeys stopped stayed as a zombie, Vite's lock took it for a running preview, and the budget in the same job could not start its own server. Three runs of a temporary diagnosis on the branch `fix/diagnose-budget-server` found that
- `content.test.ts` refuses a variant without every offered language, a shared text that names a programming language, a variant that names another one, and variants that are all equal. A test of the dictionaries refuses a `{language, select}` without a branch of its own for every offered language

## 0.6.0 – not published yet

Built on December 25, 2026, with the lesson _Object relationships_, and then with room on the start page, a follow-up of the lesson, and code and bold in every text of a lesson. A date follows when the version goes online.

### For learners

- Lesson _Object relationships_ in nine steps and about 20 minutes: a house with its rooms and a team with its players, both removed, prediction, experiment, terms, code, time travel, a new example with a book and a library, quiz
- A house makes its three rooms when it is built, and a team is put together from Mia, Sam and Lea, who were there before it. When the house is demolished, its rooms go with it, because nothing else had them. When the team is dissolved, the players stay on the bench
- The house keeps its kitchen: it offers no way to take a room out. A player can leave the team and join it again, and stays a player either way
- In _Developer_ mode the same moment is reachability: after `house = None` nothing reaches the house, and only the house reached its rooms, while `mia`, `sam` and `lea` still reach the players
- In the colors of the system, the letters of the players sit inside whole circles
- Code and important words look as they should in every text of a lesson: in the explanation of a mistake, in how a term appears in the lesson, where the comparison stops being true, when an idea pays off, and in the result of a prediction. Five of the six lessons showed backticks or stars there, such as `**Brew**` after a prediction of the coffee machines
- Seven terms, where the comparison with a house and a team stops being true, when a whole should own its parts, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic. The Arabic chooses the gender of each player, and the dual for two players

### For instructors

- Lesson 7.1 in the [review package](docs/curriculum/review-academic.md), with twelve questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with twelve new rows of terms and five more uncertain points
- [Claims and sources](docs/curriculum/claims-and-sources.md#lesson-71-object-relationships) of lesson 7.1: 12 statements, 8 with the passage that was read, 3 checked by running the programs, 1 open for a reviewer, and four simplifications made on purpose. The UML specification could not be read, so no claim cites it
- Lesson 7.1 introduces aggregation and composition, which the plan first gave to lesson 7.2, because removing a whole is the experience of the module
- The [manual checklists](docs/accessibility/manual-checklists.md) have a path through the house and the team, with rows for NVDA, zoom, reduced movement, high contrast, Arabic and reflow, and the [demo script](docs/demo-script.md) a part of three minutes for the sixth lesson
- The texts of the other five lessons did not change

### For developers

- `AssemblyEngine` in `packages/simulation-engine`, with code and sentences for every request. `assemblyStatement` gives each request one statement, which the code panel and the buttons of developer mode both write
- The shared statements know a name that points to nothing yet (`empty`) and again (`release`), and objects handed over by their names, also as one list. TypeScript declares such a name once with `let house: House | null = null;`
- A parity test of the house and the team in Python, in TypeScript and in the simulation, whose runners let the classes decide, and which reads the public names of `House` in both languages
- The journey through the lesson, a keyboard test that keeps the focus on the button that changes its name, automatic accessibility checks of the states that appear after an action, and the lesson in the budgets
- The start page loads the outlines of all lessons in one file instead of one file each, with 2.5 KiB less script, and so does every lesson that is opened by a link. A session takes its outline from `outlineOf` in the catalog, and the linter refuses an import of `outline.json` in a lesson (B-52)
- Two more reference pictures, the kitchen that the house keeps and the laboratory in the colors of the system: 123 for each platform. Storyboards 20 to 23 describe the laboratory as it is built, and adding a lesson names every document that lists the lessons (B-56)
- Reference pictures of the laboratory on a phone and a desktop, in dark Arabic, in developer mode, the library, four frames of a house that is demolished, three of a team that is dissolved and two with reduced movement: 121 for each platform. The start page and the roadmap changed, because they name six open lessons
- Every text of a lesson that the page shows as a sentence goes through `RichText`: in the steps of the code and the terms, the transfer, the goals, the recap, the praise, the interview and the result of a prediction, which keeps the code and bold of the chosen answer inside its sentence. Titles, names of steps and buttons show their text as it is. A journey opens every page of every lesson in both languages and both modes, and fails when a text, a label, the title or the description shows a mark as a character

## 0.5.0 – not published yet

Started on December 25, 2026, with a state table for many objects on phones, which the checkout of the lesson _Polymorphism_ needs, and continued the same day with that lesson, with code on buttons that fits with large text, and with code lines that break in the right places. A date follows when the version goes online.

### For learners

- When the objects do not fit side by side, the state table gives every object a table of its own, one below the other, instead of cutting off the last column. Three vehicles on a phone show every value without scrolling sideways. Where the columns fit, as two objects mostly do, nothing changes
- Lesson _Polymorphism_ in nine steps and about 20 minutes: one checkout with four ways to pay, refusals, prediction, experiment, terms, code, time travel, a new example with a media player, quiz
- One checkout asks a card, cash, a phone wallet and a bank transfer for the same bill with one call, `pay`, and never asks what it got. Each answers in the way of its own class: the bank approves the card, cash is handed over in notes and gets change back, the phone wallet pays after a scan, and a bank transfer is pending until the next day
- Each says no in its own way, when its money is less than the bill: the bank declines the card, the purse is short, the wallet asks to be topped up, and the bank refuses a transfer
- An instant transfer, a kind of bank transfer, joins as a fifth way to pay without a change in the checkout. Its money arrives at once, and the picture marks the `pay` of `BankTransfer` that did not run
- A media player presses _Play_ on a song, a film and a podcast without asking what they are, and a radio station joins without a change in the player
- Seven terms, where the comparison with a checkout stops being true, when polymorphism is worth it, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic
- Quiz questions that name code show it as code. Three questions each of the lessons _Abstraction_ and _Inheritance_ showed their backticks
- Long code in a sentence breaks after an opening parenthesis or before the dot of a member, when the line is too narrow for it, in every lesson
- In _Developer_ mode with text twice the usual size on a phone, code on buttons stays inside the button, in every lesson. It wraps at a dot or after an opening parenthesis, with lines of similar length, such as `account` above `.withdraw(50)`. A class name breaks inside only when it alone is longer than the button. Before, the buttons of the bank, the vehicles, the checkout and the media player ran out of their box
- Highlighted code in captions, slips, the small examples and the checkout breaks at a dot or after an opening parenthesis, and never inside a number, as `account` above `.withdraw(600)` instead of `withdraw(6` above `00)`
- The ticket tree of lesson 5.1 makes its steps smaller and puts each price below its name when it is narrow, as with large text on a phone. Class names and descriptions keep their lines, where `StudentTicket` broke every three letters before

### For instructors

- Lesson 6.1 in the [review package](docs/curriculum/review-academic.md), with twelve questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with ten new rows of terms and five more uncertain points
- [Claims and sources](docs/curriculum/claims-and-sources.md#lesson-61-polymorphism) of lesson 6.1: 17 statements, 13 of them with the passage that was read, two checked by running the programs alone, two open for a reviewer, and six simplifications made on purpose
- The checkout as an [analogy](docs/curriculum/analogies.md), and where it stops being true
- The self-review corrected two mix-ups of lesson 6.1 before it was committed: a call looks for its method from the class of the object upward, as lesson 5.1 shows, and in Java and C# a class also implements the interfaces of the classes that it inherits from. Two new sources support the second: the Java Language Specification and the C# language specification
- The texts of the other four lessons did not change

### For developers

- `StateTable` measures whether its columns fit, before the browser shows them and whenever the room or the table changes size, and otherwise shows one table per object with the name of the object as its caption ([ADR 0020](docs/decisions/0020-state-table-layout.md)). Only the empty space after the last value may be cut off. It adds 0.4 KiB of script to the start page
- Browser tests at 320 pixels and with extra large text measure the area of the state table itself, in English and Arabic, with three vehicles and with four cars, and automatic accessibility checks cover the tables of single objects. The keyboard test of a state table that scrolls was replaced, because nothing has to be scrolled any more
- Reference pictures: the vehicles on a phone changed, and the state of three vehicles in dark Arabic on a phone 320 pixels wide is new: 91 for each platform
- `PaymentEngine` with five ways to pay, and the media player of the transfer step (`playCall`), in `packages/simulation-engine`, with code and sentences for every call. The shared statements know a call of a function, such as `checkout(card, 18)`, in Python and TypeScript
- A prediction can complete the workbench with `prepare`, such as adding the one object that is still missing, instead of starting it again from `setup`. Revealing the answer keeps what the learner did before
- Lessons that count their movement in beats share the code for it: `atBeats()` in `features/visualizer/beats.ts` and `at()` in `styles/_beats.scss`, used by the vehicles and the checkout
- `BreakableCode` offers a line break in code after an opening parenthesis and before the dot of a member. `RichText` uses it for all inline code, and quiz questions are rich text, like their answers
- `InlineCode` writes code in a sentence, on a button or in a card: from left to right, with the breaks of `BreakableCode`, and `overflow-wrap: anywhere` as the last resort, which also lets the label of a button shrink below a long name. `RichText`, every button whose label is code and the constructor in the vehicle cards use it. The older helper of `VehicleStage` is gone (B-50). A short argument of up to four characters stays with its call, as in `__init__(4)`, instead of standing alone on a line
- Reference pictures: the vehicles in developer mode changed on macOS and Linux, because the constructor breaks before the dot and the button `motorcycle.accelerate()`, 7 pixels wider than its column at 1360 pixels, now wraps inside it. The bank in developer mode changed by six pixels of smoothing on macOS. Still 107 for each platform
- `Statement` gives the breaks of `BreakableCode` to its colored tokens, with `breaksIn`, which finds the places where code may wrap as offsets (B-35). The start page grows by 0.2 KiB of script for it
- The three browser tests _the page adapts_ also run in _Developer_ mode, on every page of every lesson: 90 more tests in three browsers
- The tail of a speech bubble stays a triangle in forced colors, in the lessons _Inheritance_ and _Polymorphism_. It had become a square
- A parity test of the payments in Python, in TypeScript and in the simulation: scenarios that reach every answer and every request that the page never offers, the edge of the money of every way to pay, the program of the code panel with its receipts, and the media classes of the transfer step
- Reference pictures of the checkout at three sizes, in dark Arabic at two sizes, in developer mode, with five ways to pay on a phone 320 pixels wide, with replaced colors in Firefox, the media player, five frames of an instant transfer that pays and two of it with reduced movement: 107 for each platform
- `pnpm budget` also checks the fifth lesson
- Automatic accessibility checks in states of the checkout that only appear after an action, and the tests of large text and of 320 pixels with five ways to pay. The keyboard test uses the checkout and the media player without a pointer
- [What the fifth lesson taught](docs/curriculum/lesson-format.md#what-the-fifth-lesson-taught): 13 traps for the next lesson
- Lighthouse 13.9.1 was refused again at the start of the lesson, and nothing overrides the rule ([measurements](docs/performance/budgets-and-results.md#lighthouse))

## 0.4.0 – not published yet

Started on December 22, 2026, with the lesson _Inheritance_, and finished on December 24, when it reached `main`. A date follows when the version goes online.

### For learners

- Lesson _Inheritance_ in nine steps and about 20 minutes: a vehicle family, shared behavior, prediction, experiment, terms, code, time travel, a new example with bus tickets, quiz
- A car, a motorcycle and a truck share everything that `Vehicle` writes once. Building a truck shows one object built in two parts: `Vehicle` sets the wheels and the speed, then `Truck` adds its cargo bed
- Every call climbs visibly from the class of the object until it finds the method. The car finds its horn in `Vehicle`, the motorcycle's own _Accelerate_ replaces the inherited one, and the horn of the truck first calls the one of `Vehicle` with `super`, then adds its own. _Load_ fails on the car, because methods pass down and never sideways
- Bus tickets in four classes. A new fare in `Ticket` changes three of the four prices, and the price of a student ticket climbs two levels
- Seven terms, where the comparison with vehicles stops being true, when inheritance is worth it, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic
- Answers that name code show it as code. Three answers of the bank quiz showed their backticks, such as `` `_balance` in Python ``

### For instructors

- Lesson 5.1 in the [review package](docs/curriculum/review-academic.md), with eleven questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with 15 new terms and four more uncertain points
- [Claims and sources](docs/curriculum/claims-and-sources.md#lesson-51-inheritance) of lesson 5.1: 22 statements, 19 of them with the passage that was read, three open for a reviewer, and six simplifications made on purpose
- The vehicle family as an [analogy](docs/curriculum/analogies.md), and where it stops being true
- The texts of the lessons _Classes and objects_, _Encapsulation_ and _Abstraction_ did not change

### For developers

- `VehicleEngine`, the vehicle family and the bus tickets (`priceCall`) in `packages/simulation-engine`, with code and sentences for every call
- The state table can name a field that an object does not have (`isAbsent`), in italics
- The number format of the lessons moved from lesson 4.1 to `apps/web/src/i18n/numbers.ts`, so that every lesson can share it
- A parity test of the vehicles: 40 random scenarios of 30 actions each in Python, in TypeScript and in the simulation, including the order of the constructors, the ticket classes of the transfer step, and the compiler error TS2377 that the pitfall names, asked from the TypeScript compiler itself
- Reference pictures of the vehicles, the tickets, five frames each of a truck being built and of a call that climbs, two frames of that call with reduced movement, and the blueprints with replaced colors in Firefox: 90 for each platform
- `pnpm budget` also checks the fourth lesson
- Automatic accessibility checks in states of the vehicle family that only appear after an action. The keyboard test uses the vehicle family and the tickets without a pointer
- All journeys choose quiz answers by the words that the page shows, with `plain()`
- [What the fourth lesson taught](docs/curriculum/lesson-format.md#what-the-fourth-lesson-taught): 14 traps for the next lesson
- Lighthouse 13.9.1 is refused like 13.9.0, and nothing overrides the rule ([measurements](docs/performance/budgets-and-results.md#lighthouse))

## 0.3.0 – not published yet

Started on December 21, 2026, after the first commit, with the lesson _Abstraction_, and finished on December 22. A date follows when the version goes online.

### For learners

- Lesson _Abstraction_ in nine steps and about 20 minutes: two machines, a look inside, prediction, experiment, terms, code, time travel, a new example with a light switch, quiz
- Two coffee machines with the same buttons, a bean machine and a capsule machine. Both keep one contract: _Brew_ gives a cup or says no when the tank is empty, and _Fill_ fills the tank. _See inside_ makes both housings transparent and shows that each machine runs other steps
- _By hand_ runs the steps of the bean machine from outside. On the capsule machine the same program stops at its first line, because that machine has no step called grind, and nothing changes
- A light switch with three bulbs. A new bulb changes nothing for the person at the switch, until a smart bulb breaks its promise
- Seven terms, where the comparison with coffee machines stops being true, when an abstraction is worth it, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic
- With reduced movement, the lamps of the cash machine stay empty until their turn, as those of the coffee machines do. Before, a dimmed result showed early
- With text twice the usual size on a phone, long words in headings break instead of running out of the page, and the buttons above code move to a new line

### For instructors

- Lesson 4.1 in the [review package](docs/curriculum/review-academic.md), with eleven questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with its new terms and four more uncertain points
- [Claims and sources](docs/curriculum/claims-and-sources.md#lesson-41-abstraction) of lesson 4.1: 17 statements, each with what was read, two of them open for a reviewer
- The coffee machines as an [analogy](docs/curriculum/analogies.md), and where they stop being true
- The texts of the lessons _Classes and objects_ and _Encapsulation_ did not change

### For developers

- `CoffeeEngine`, the coffee machines and the light switch in `packages/simulation-engine`, with code and sentences for every step
- A call of a step that an object does not have is a statement of its own (`isMissing`). Each adapter says how its language refuses it: Python while the program runs, TypeScript before
- A parity test of the coffee machines: both classes in Python, in TypeScript and in the simulation, with the same requests. It also asks Python and the TypeScript compiler how they refuse a step of the capsule machine
- Reference pictures of the coffee machines, the light switch and five frames of the bean machine, and two frames each of the cash machine and the bean machine with reduced movement: 70 for each platform
- `pnpm budget` also checks the third lesson
- Automatic accessibility checks in states of the coffee machines that only appear after an action. The keyboard test uses the coffee machines and the light switch without a pointer
- [What the third lesson taught](docs/curriculum/lesson-format.md#what-the-third-lesson-taught): eight traps for the next lesson
- CI also runs on every push to `develop`, `feature/**` and `fix/**`, so a branch is checked before it is merged, also without a pull request
- Dependabot ignores TypeScript 6.1 and later until `typescript-eslint` accepts it ([ADR 0018](docs/decisions/0018-versions-and-supply-chain.md))
- The test of a slow connection holds the scripts of the lesson until the loading notice was seen. WebKit on GitHub's runner had missed the notice twice in one run
- Component tests give a page four seconds to arrive instead of one. The first page of a test file also loads its modules, and a runner of GitHub needed more than a second for that
- The history on GitHub starts with one commit that follows Conventional Commits, under the owner's name. The two commits of the first push are kept as the tag `backup/first-push-2026-12-21`, and the [first runs of CI](docs/deployment/github.md#the-first-run) are recorded

## 0.2.0 – not published yet

Started on December 20, 2026, with the stabilization milestone. The lesson _Encapsulation_ followed on December 21. A date follows when the version goes online.

### For learners

- Lesson _Encapsulation_ in nine steps and about 20 minutes: two places for money, writing directly, prediction, experiment, terms, code, time travel, a new example with a prepaid meter, quiz
- A bank with two objects that start alike. Anybody can write the balance of the cash box. The cash machine has no setter and checks every request: above 0, at most 500 at once, covered by the balance. A refused request shows which check failed
- The cash box names each rule that it breaks: below zero, or a balance that its list of changes does not add up to
- A prepaid meter with one careless method. Each of four answers to "how would you repair it?" changes the meter, so the learner can try the repair
- Eight terms, where the comparison with a bank stops being true, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic
- Every lesson links to the next and to the previous one. _Learn_ in the header opens the lesson that was open last
- Two open tabs of a lesson share their progress. Neither loses what the other did
- The start page loads 17% less script than in 0.1.0

### For instructors

- Lesson 3.1 in the [review package](docs/curriculum/review-academic.md), with ten questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with its new terms
- [Claims and sources](docs/curriculum/claims-and-sources.md) of lesson 3.1: 18 statements, each with what was read, three of them open for a reviewer
- The bank as an [analogy](docs/curriculum/analogies.md), and where it stops being true
- The texts of the lesson _Classes and objects_ did not change

### For developers

- One lesson page for every lesson. A lesson is a folder in `features/lessons` that hands six parts to it ([ADR 0016](docs/decisions/0016-lesson-architecture.md)). The bank is the first lesson that was built on it
- `BankAccount`, `BankEngine` and the prepaid meter in `packages/simulation-engine`, with code and sentences for every step, like the cars
- A parity test of the bank: the cash box and the account in Python, in TypeScript and in the simulation, with the same requests. It also runs the program that writes a balance, in Python, and asks the TypeScript compiler about it
- The TypeScript examples of every lesson are checked by the compiler (`content/code-examples/tsconfig.json`, part of `pnpm typecheck`)
- Reference pictures of the bank, the meter and five frames of the cash machine: 54 for each platform
- `pnpm budget` checks each lesson after the start page
- Automatic accessibility checks in states of the bank that only appear after an action. The keyboard test uses the bank without a pointer
- [What the second lesson taught](docs/curriculum/lesson-format.md#what-the-second-lesson-taught): six traps for the next lesson
- A spring and a frame loop of our own on the start page. Motion comes only with the lesson _Classes and objects_ ([ADR 0015](docs/decisions/0015-animation.md))
- Progress format 2 with counted changes, merged between tabs. Format 1 is converted ([ADR 0017](docs/decisions/0017-merging-progress.md))
- ESLint 10, the newest compatible versions of all tools, and a day of waiting before a new package version is installed ([ADR 0018](docs/decisions/0018-versions-and-supply-chain.md))
- Reference pictures for Linux on arm64, drawn in the pinned image of CI, and `pnpm test:visual:linux` ([ADR 0019](docs/decisions/0019-reference-pictures.md))
- CI: actions and image pinned, values passed through the environment, the visual job on an arm64 runner
- Templates for issues and pull requests, Dependabot, line ends for Git, and a [guide for the first push](docs/deployment/github.md)
- A Git repository with the branches `main` and `develop`. Its hooks refuse a commit message without a type and staged files that fail the linters. The ignore rules also cover Python environments, caches of tools and temporary files
- Report and review of the [stabilization milestone](docs/reviews/stabilization-report.md) ([review](docs/reviews/stabilization-review.md)) and of the [lesson _Encapsulation_](docs/reviews/phase-2-encapsulation-report.md) ([review](docs/reviews/phase-2-encapsulation-review.md))

### Repaired

- Two tabs of one lesson overwrote each other's progress
- When the animation features of Motion failed to download, the cars of the lesson stayed invisible
- The security policy blocked the empty style element that Motion adds while a car leaves the stage

## 0.1.0 – not published yet

The first lesson, built on December 19 and 20, 2026. A date follows when the version goes online.

### For learners

- Lesson _Classes and objects_ in nine steps: blueprint, building, prediction, experiment, terms, code, time travel, phones, quiz
- Workshop with up to four cars: build, start, switch off, accelerate, brake, refuel, paint, remove. Refused actions give a reason
- Time travel with play, pause, single steps, speed, timeline and transcript
- _Real life_ mode without programming terms, and _Developer_ mode with identity and code
- Example programs in Python and TypeScript that follow every action
- Two transfer questions, six quiz questions with an explanation for every answer, three interview questions
- English and Arabic, from right to left
- Light and dark theme, three text sizes, full, reduced or no animation
- Progress is saved on the device and can be deleted
- Start page with a first experiment, and a roadmap of all 19 modules

### For instructors

- [Review package](docs/curriculum/review-academic.md), [sources of every statement](docs/curriculum/claims-and-sources.md), [rubrics](docs/curriculum/rubrics.md) and [curriculum](docs/curriculum/curriculum.md)

### For developers

- Simulation engine without a framework, time travel with snapshots, adapters for programming languages
- Tests that run the shown programs and compare them with the simulation
- Tests in three browsers, accessibility scans, comparison of pictures, budgets for downloads and frames
- Workflow for GitHub Actions, checks before each commit
- Headers for security and caching, and the licenses of all libraries and fonts, in every build

### Known limits

See the [report of phase 1](docs/reviews/phase-1-report.md#known-limits).
