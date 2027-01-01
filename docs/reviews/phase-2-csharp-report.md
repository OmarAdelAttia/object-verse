# Report of phase 2: C# as the fifth programming language

**In short:** Every lesson now offers its code in C# too. The list of languages shows Python, TypeScript, JavaScript, Java and C#, and the classes, the programs, the explanations of _Developer_ mode, the parts of the code, the quiz and the interview follow the choice, in English and Arabic. C# is the first language of the lessons that spells their names differently: methods and properties with a capital letter, interfaces with `I`, and `base` instead of `super`. The page spells the code in every shared sentence for the chosen language, so a C# learner reads `Pay` where a Java learner reads `pay`. Where C# behaves differently, the text says what C# does: a method replaces an inherited one only when it is `virtual` above and `override` below, a balance is a property whose `set` accessor is private, an `int` variable holds its number, and a class names its interface after a colon. The programs are top-level statements. CI compiles the 40 programs with the .NET SDK 10 and runs the 37 that the compiler accepts, and runners in C# let the parity tests give the same requests to the simulations and to the classes in all five languages.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Complete Java, verify CI, and continue with C#, C++ and the rest of phase 2 | Java reached `develop` and `main` after CI passed. Done for C#, the third of the four languages of phase 2 (B-17, [ADR 0022](../decisions/0022-programming-languages.md)): an adapter, the classes and 40 programs in 63 files, a C# text for each of the 188 texts with variants in English and Arabic, and the branches of the dictionaries | [Backlog B-17](../product/backlog.md#phase-2-core-concepts), [compatibility matrix](../curriculum/language-compatibility.md) |
| 2 | Keep the academic accuracy of each language, and do not assume that languages share the same behavior of objects | Every text that a C# learner sees was read against C# twice, the second time by AI agents, which tried seven of the doubtful cases with the compiler. Each shared text that was false or misleading for C# became a variant or was rewritten so that it is true in every language, and thirteen findings concern what was wrong before, most of it for Java | [Review](phase-2-csharp-review.md) |
| 3 | For a missing feature, the closest idiomatic alternative, and its difference explained | C# has every word that the lessons teach, and properties besides. What differs is explained where it matters: `virtual` and `override`, properties with a private `set` accessor, value types, the order in which a constructor sets the fields of a subclass, and that a member cannot have the name of its class | [ADR 0028](../decisions/0028-csharp-top-level-programs-and-roslyn-watch.md) |
| 4 | Improve what exists along the way | The page spells the names of shared code for each language ([ADR 0027](../decisions/0027-names-spelled-for-the-language.md)). A heading within a step shows code. The laboratory of lesson 6.1 grows the playlist of the program in every language, and a test runs it. Twelve older defects are repaired, among them the label "The function checkout" in Java and a Java text of lesson 7.1 without `implements` | [Review](phase-2-csharp-review.md#found-in-earlier-lessons) |
| 5 | Keep the teaching quality: no programming needed, real examples, misconceptions, sources | Kept. The lessons and their examples are the same, only their code has a fifth language. 45 new statements of the claims rest on the documentation of Microsoft or on the compiler of the SDK 10.0.405, 57 statements name C# in all, against 10 before, and the sources grew from 166 to 243 with 77 pages of Microsoft, read from December 26 to 31, 2026. Eight statements cite pages that the sources of their lessons lack (CS32). That was repaired afterwards with B-68, on January 1, 2027: they cited eleven sections on eight pages | [Claims and sources](../curriculum/claims-and-sources.md) |
| 6 | Work in `feature/*` branches with small commits, push, check CI, and merge into `main` only after the checks | Followed on `feature/csharp`: six commits, each checked on its own, on top of the repair of three advisories that was made on `fix/minimatch-advisories` first. Each branch reaches `develop` and `main` only after CI passed on GitHub | [Results](#results) |
| 7 | Lower no limit, keep the Lighthouse problem documented, and bypass no rule of the supply chain | Kept. Coverage thresholds, budgets and rules are unchanged. On December 31, 2026 the registry still listed `puppeteer-core` 26.3.0 with `chromium-bidi` 157.0.8090-0 under Lighthouse 13.9.1, and nothing overrides the rule that refuses it | [Lighthouse](../performance/budgets-and-results.md#lighthouse) |
| 8 | Invent no review, feedback, result or measurement | Kept. The second reading was done by AI agents, not by people. Reviews by people are pending | [Known limits](#known-limits) |

## Decisions

Two new decision records. Both follow [ADR 0022](../decisions/0022-programming-languages.md), which gives each language its own texts and plans one language per milestone.

1. **The page spells the names of shared code for the chosen language** ([ADR 0027](../decisions/0027-names-spelled-for-the-language.md)). An adapter spells variables, members and interfaces, and the manifest of each lesson lists the names that its shared texts write as code. The page spells the code between backticks of every shared text, so `` `pay` `` reads `Pay` in C#, and about 120 texts need no variant for a capital letter.
2. **Programs are top-level statements** ([ADR 0028](../decisions/0028-csharp-top-level-programs-and-roslyn-watch.md)), with the implicit `using` directives of a console project. The classes of a lesson are public classes in a file-scoped namespace, one file each.
3. **The compiler of the SDK checks every file without a project,** with C# 14, nullable reference types and every warning wave, warnings as errors, and messages in English, because the lessons quote them. Nothing is downloaded.
4. **The runners watch the classes through copies that Roslyn writes.** `Instrument.cs` parses each file of a lesson and adds a report at the start of each watched method, at each field that a constructor sets, at each initial value of a field and at the end of each constructor. The files that learners read stay as they are, and no package is needed.
5. **A word that a language writes differently is code in a shared text,** such as `` `super` ``, which C# shows as `base`. A term or a label that differs as a whole has a text for each language.
6. **CI installs the SDK 10.0.405** of the security release 10.0.16 from Microsoft and stops unless the SHA-512 is the one that the `releases.json` of .NET 10 lists.

## Files

What the commits of the milestone contain, counted by `git status` against `develop` before them, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 84: the C# adapter and the spelling of names for each language (2), the classes and programs in C# (63), the helper that compiles and runs them in the tests (1), nine runners of the parity tests with `Watch.cs`, `Lines.cs` and `Instrument.cs`, which writes the watched copies (12), a test of the texts for each language (1), the isolation of names in Arabic (1), the two decision records, and this report with its review (4) |
| Reference pictures | 18: the class of lesson 2.1 in C#, new on each platform, and eight changed pictures on each platform |
| Changed | 142: documents (22), the texts and sources of the lessons (21), the app (38) and the texts of its interface (12), its tests (10), the language adapters (8) and their tests (9), the lists of programs (7), the browser and picture tests (8), the schema of the content (3) and its tests (2), a program in Java (1), and CI (1) |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/polymorphism, then Developer and C#
pnpm verify                 # every check of CI except the pictures and pnpm audit
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
dotnet run content/code-examples/polymorphism/csharp/Player.cs   # a program whose classes are in its own file, with the .NET SDK 10
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)). The unit tests need the JDK 25 and the .NET SDK 10 ([CONTRIBUTING](../../CONTRIBUTING.md)). The programs whose classes are in files of their own need those files too, which the tests give to the compiler.

## Results

Complete run at the last commit of C#, on top of the repair of the advisories: `pnpm verify` on December 31, 2026, the pictures and `pnpm audit` on January 1, 2027, on one Mac with an Apple processor, macOS, Node.js 24.18, Temurin 25.0.4+7 and the .NET SDK 10.0.405. The pictures for Linux were compared in the pinned container of CI, in a Linux machine on the same Mac. Before this milestone, CI had passed all six jobs for Java on `feature/java`, on `develop` and on `main` (runs 51975306175, 51976194127 and 51977568374), so the milestone starts from a green `main`. On December 31 `pnpm audit` found three moderate advisories in minimatch, which only ESLint and typescript-eslint use, published after Java. They were repaired on `fix/minimatch-advisories` (0.11.1 of the [changelog](../../CHANGELOG.md)), and the commits of C# follow it.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Documents | `pnpm docs:check` | 91 documents, every link and every quotation right |
| Code rules | `pnpm lint`, `pnpm lint:styles` | Passed, no warning |
| Types | `pnpm typecheck` | Passed, five projects and the examples |
| Unit and component tests | `pnpm test:coverage` | 1,772 of 1,772 passed, in 51 files |
| Translations | `pnpm i18n:report` | Passed: all 694 texts of the interface in both languages, and all seven lessons |
| Browser tests | `pnpm test:e2e` | 576 passed, 156 skipped on purpose, in 5.1 minutes |
| Budgets | `pnpm budget` | 15 of 15 passed |
| Pictures on macOS | `pnpm test:visual` | 84 of 84 passed, 147 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux` | 84 of 84 passed in the container of CI, 147 pictures, one of them new and eight changed |
| Known vulnerabilities | `pnpm audit`, `pnpm audit deprecations` | Three moderate advisories in minimatch, repaired first on `fix/minimatch-advisories`. Then none, and no deprecated package |
| Workflows | zizmor 1.33.1, offline, with its strictest set of rules | No finding |
| Secrets | gitleaks 8.30.1 over the 244 new and changed files and the commits | None, and no personal data or local path |

The 238 new unit tests are 183 for the examples, most of them compiling the 63 files of C# and running its programs, 23 in the parity tests, 11 for the adapters, 18 in the tests of the app and 3 for the content.

**Three complete runs came before the one above.** The first stopped at the formatting, because the line breaks of the C# adapter and of two parity tests were not those of Prettier. The second stopped at the types: a field of a test that is declared optional but receives `undefined`, which `exactOptionalPropertyTypes` refuses, and an output of a program of the media player that a test read without asking whether it exists. The third passed with the same numbers, before the work was cut into commits and without the repair of the advisories. Before them, a run of the adapter tests alone failed one test, a TypeScript program of lesson 4.1 that took 12 seconds against a limit of 5 while other programs kept the Mac busy. A later run at a lower load, with five more tests, passed all 727 in 22 seconds. The formatting, the documents, the code rules, the styles, the types and the unit tests ran again for each commit, and the pictures on macOS for each commit before C#. That check found a test of a question of lesson 5.1 and the picture of the vehicles in _Developer_ mode on both platforms, which the cutting into commits had put one commit too late. Each now comes with the change that it shows.

### Coverage

|            | Before the milestone    | Now                     |
| ---------- | ----------------------- | ----------------------- |
| Statements | 99.33% (3,860 of 3,886) | 99.34% (3,973 of 3,999) |
| Branches   | 97.52% (2,880 of 2,953) | 97.61% (2,946 of 3,018) |
| Functions  | 99.53% (1,271 of 1,277) | 99.54% (1,316 of 1,322) |
| Lines      | 99.73% (3,335 of 3,344) | 99.73% (3,435 of 3,444) |

The column _Before_ was measured in a separate working tree of `develop` with the repair of the advisories. The milestone adds 113 statements and covers 113 more, so 26 stay uncovered, as on `develop`, and one branch fewer is uncovered, 72 of 3,018.

### Accessibility

- **Automatic:** axe finds no violation on any page that the tests open, in both languages and themes, also with text twice the usual size on a phone, in _Real life_ and in _Developer_.
- **C# at 320 pixels:** New rows open the code step of every lesson in C#, in English and Arabic, and find nothing cut off. The messages of the C# compiler wrap below their label.
- **Arabic:** The name `C#` keeps its sign after the letter, in the list of languages, in the message about code that could not be loaded, and in every Arabic text (CS7, CS8 of the review).
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) are unchanged, because no part of a lesson changed its behavior.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | Before | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 163.6 KiB | 164.5 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 165.0 KiB | 165.9 KiB | Same |
| Everything on the start page, English | 258.7 KiB | 259.6 KiB | 1,024 KiB |
| Scripts that a lesson adds after the start page, English | 30.2 to 60.9 KiB | 31.9 to 63.8 KiB | 150 KiB |
| Lighthouse, four categories | Not measured since the stabilization milestone | Not measured | 95, 100, 95, 95 |

The column _Before_ is Java, which `develop` has. The start page grew by 0.9 KiB: 0.8 KiB in the file of the icons and settings (`useMotionLevel`, from 5.3 to 6.2 KiB), which brings every adapter, and 0.1 KiB in the file that keeps the name of a language in one piece in Arabic. Each lesson grew by 1.7 to 6.6 KiB in English and by 1.6 to 7.0 KiB in Arabic. Its code in C# comes only to a learner who chooses C#, in a file of 0.8 to 1.5 KiB. What every learner downloads now are the texts of C#, 0.4 to 2.0 KiB in English and 0.5 to 2.4 KiB in Arabic, its sources, 0.7 to 4.2 KiB, the manifests of the code, 0.1 to 0.3 KiB, and 0.2 KiB of shared code that spells the names for each language. Lesson 8.1 grew most, because 24 of the 77 new sources are its own. B-67 is to load only the texts and sources of the chosen language ([all measurements](../performance/budgets-and-results.md)).

### Pictures

147 pictures for each platform. One is new on each platform, the class of lesson 2.1 in C#, and eight changed on each platform. Each was looked at: the note under the code in the six pictures of _Developer_ mode (CS15), the tag "added" of the vehicles (CS25), `super` as code in the tickets (CS3), `play` as code in the heading, question and answers of the media player (CS17, CS28), and keywords of TypeScript that a commit of December 25 colored, which the pictures of the assembly laboratory, the research laboratory and the checkout show now. No movement changed.

## Review of the code

The [review](phase-2-csharp-review.md) went through the milestone from the points of view of the earlier ones, and three more AI agents read every text that a C# learner sees a second time, each a part of the lessons, while a fourth tried to refute each of their 21 findings. It found no critical defect. The one high defect, a helper of the tests that filled the disk, is repaired. The ten medium ones are texts that were false for C#, from both readings, names of the code written as words in sentences and as text in _Developer_ mode, the word `super` in lesson 5.1, `#C` in Arabic, a playlist that the laboratory of lesson 6.1 could not grow in C# or Java, and two shared texts of lesson 7.1 without `implements` for Java. All ten are repaired. Of 21 low findings, 19 are repaired, and two stay open: B-67, and eleven pages that statements of the claims cite and the sources of their lessons lack (CS32). That one was repaired afterwards with B-68. This was a **self-review**, and the second reading was by AI as well. A review by another developer is pending.

## Reviews by people

None. The academic package asks to read every lesson with C# too. The [translation review](../curriculum/review-translation-ar.md) asks about «دالة الكتابة» for a `set` accessor. Both wait for the owner to find reviewers.

## Known limits

- The programs are top-level statements. A learner who later meets `static void Main` in a book sees more ceremony, and the lessons do not explain it yet.
- `Instrument.cs` uses the libraries of the compiler that come with the SDK, so a later SDK may change what it parses. Dependabot updates the pinned actions, not the SDK, so the SDK of CI and its checksum are raised by hand.
- The order of construction that lesson 5.1 draws holds in C# only because the classes of the vehicle family write no initial value beside a field. Two other subclasses of the lesson write one, `StudentTicket` and the `Bus` of the program that the compiler refuses. Claims 15 and 37 of the lesson say so.
- Eight statements of the claims cite eleven pages that the sources of their lessons lack (CS32). That was repaired afterwards with B-68: they cited eleven sections on eight pages.
- Each lesson downloads the texts and sources of all five languages, also for a learner who chose one (CS30, B-67).
- The C# texts were translated into Arabic by AI.
- Lighthouse was not run for the lessons since the stabilization milestone. On December 31, 2026 the registry listed Lighthouse 13.9.1 as the newest version. It needs `puppeteer-core` 26.2.0 or newer, and the newest, 26.3.0, still pins `chromium-bidi` 157.0.8090-0, which shows a trust downgrade that pnpm rates as a possible takeover of the package. Because nothing had changed, the installation was not tried again, and nothing overrides the rule ([Lighthouse](../performance/budgets-and-results.md#lighthouse)).
- C++, the last language of phase 2, follows with B-17.

## What remains

The pages that the claims cite (B-68, done afterwards), C++ (B-17), the texts and sources of the chosen language (B-67), lessons 8.2 to 8.5 (B-62), a word and its number on one line (B-59), the moved sources (B-60), room on the start page for every planned lesson (B-61), practical exercises (B-18), modules and lessons in the left panel together with buttons that stay below the caption (B-19, B-39), the lessons 3.2 to 7.4 (B-36, B-37, B-48, B-51, B-55), and the updates that Dependabot proposes.

## Recommended next phase

**The pages of the claims, then C++.** B-68 adds the eleven pages that statements of the claims cite to the sources of their lessons, with a test, on a branch `fix/<name>`. That was done afterwards, on `fix/sources-of-the-claims`. C++ follows on a branch `feature/<name>`. C++ is compiled like Java and C#, so the compiled code panel, the refused programs and the texts that choose by language carry over. C++ has no common base class and no interfaces, only abstract classes, its methods are not virtual unless they say so, and its objects can be values that an assignment copies, so the texts of lessons 4.1, 6.1 and 8.1 need the most care. Read [what the fifth programming language taught](../curriculum/lesson-format.md#what-the-fifth-programming-language-taught) first, especially the second reading of the shared texts. B-67 should come soon after, because each language adds texts and sources to every lesson.
