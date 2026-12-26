# Report of phase 2: Java as the fourth programming language

**In short:** Every lesson now offers its code in Java too. The list of languages shows Python, TypeScript, JavaScript and Java, and the classes, the programs, the explanations of _Developer_ mode, the parts of the code, the quiz and the interview follow the choice, in English and Arabic. Java is the first language of the lessons whose programs run only after its compiler has accepted them. Where a lesson shows a line that the compiler refuses, the code panel prints the message of the compiler under "The compiler refuses it", and the captions say that the program never runs. The programs are compact source files with `void main()`. CI compiles the 40 programs with the JDK 25 and runs the 37 that the compiler accepts, and runners in Java let the parity tests give the same requests to the simulations and to the classes in all four languages.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Continue phase 2 in the planned order, with the other languages of the brief | Done for Java, the second of the four languages of phase 2 (B-17, [ADR 0022](../decisions/0022-programming-languages.md)): an adapter, the classes and 40 programs in 63 files, a Java text for each of the 168 texts with variants in English and Arabic, and the branches of the dictionaries | [Backlog B-17](../product/backlog.md#phase-2-core-concepts), [compatibility matrix](../curriculum/language-compatibility.md) |
| 2 | For a missing feature, the closest idiomatic alternative, and its difference explained | Java has every word that the lessons teach: interfaces, `protected`, `@Override` and declared types. What differs is when an error appears. The compiler refuses a call of a missing method and a write to a private field before the program runs, so those texts choose by language, and a refused program shows the message of the compiler | [ADR 0026](../decisions/0026-java-compact-files-and-watched-classes.md) |
| 3 | Improve what exists along the way | A long output wraps below its label in every language. The captions of lessons 4.1 and 5.1 say in TypeScript, too, that its compiler refuses the call. Every table of tests that lists the languages has a row or a test for Java | [Review](phase-2-java-review.md) |
| 4 | Keep the teaching quality: no programming needed, real examples, misconceptions, sources | Kept. The lessons and their examples are the same, only their code has a fourth language. 36 new statements of the claims and twelve extended ones rest on the documentation of Oracle for Java SE 25, read on December 26, 2026, or on `javac` 25.0.4, and the sources grew from 108 to 166 | [Claims and sources](../curriculum/claims-and-sources.md) |
| 5 | Work in `feature/*` branches with small commits, push, check CI, and merge into `main` only after the checks | Followed on `feature/java`, in six commits: the adapters spell typed names, declarations and constructors, CI installs the JDK, the language with its tests, its decision record, the captions of TypeScript, and this record. The repairs of the review are in the commits that they belong to, the labels in the first, the outputs and tests in the third | [Results](#results) |
| 6 | Lower no limit, keep the Lighthouse problem documented, and bypass no rule of the supply chain | Kept. Coverage thresholds, budgets and rules are unchanged. On December 26, 2026 the registry still listed `puppeteer-core` 26.3.0 with `chromium-bidi` 157.0.8090-0 under Lighthouse 13.9.1, and nothing overrides the rule that refuses it | [Lighthouse](../performance/budgets-and-results.md#lighthouse) |
| 7 | Invent no review, feedback, result or measurement | Kept. Reviews by people are pending | [Known limits](#known-limits) |

## Decisions

One new decision record, [0026](../decisions/0026-java-compact-files-and-watched-classes.md). It follows [ADR 0022](../decisions/0022-programming-languages.md), which gives each language its own texts and plans one language per milestone.

1. **Compact source files.** A program is `void main()` with `IO.println`, and the packages of `java.base` are imported by themselves ([JLS 7.3](https://docs.oracle.com/javase/specs/jls/se25/html/jls-7.html#jls-7.3)). A learner sees the idea of a lesson first, and not `public static void main(String[] args)` in a class around it. The classes of a lesson are public classes in a package of their own.
2. **The runners watch the classes with the class-file API of the JDK.** `Watch.java` adds a call at the start of each watched method and around the fields that a constructor sets, while it loads the classes. The files that learners read stay as they are, and no bytecode library or agent is needed.
3. **The construction is one ordered list** of the fields set and the constructors returned, because Java 25 lets a constructor set its own fields before `super(…)`.
4. **The code panel is compiled too.** What it writes for a lesson is compiled with the classes, and its errors stand at the lines where the panel announces them.
5. **Texts that depend on when an error appears choose by language,** and _Developer_ mode writes typed names as the language declares them, `Truck truck` in Java.
6. **CI installs the build of the JDK that the checks ran with,** Temurin 25.0.4+7, through `actions/setup-java` pinned to its commit, and stops when the signature of the download does not verify.

## Files

What the commits of the milestone contain, counted by `git status` against `develop` before them, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 79: the Java adapter (1), the classes and programs in Java (63), the helper that compiles and runs them in the tests (1), the runners of the parity tests with their two shared classes (11), the decision record, and this report with its review (3) |
| Reference pictures | 3: the class of lesson 2.1 in Java, new on each platform, and on macOS the assembly laboratory in developer mode, changed |
| Changed | 119: documents (20), the texts and sources of the lessons (21), the app (25) and the texts of its interface (10), its tests (9), the language adapters (5) and their tests (9), the lists of programs (7), the browser and picture tests (7), the schema of the content with its tests (3), the statements of the simulation engine (2), and CI (1) |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/inheritance, then Developer and Java
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
java content/code-examples/abstraction/java/Serve.java   # a program of a lesson, with the JDK 25
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)). The unit tests need the JDK 25 ([CONTRIBUTING](../../CONTRIBUTING.md)).

## Results

Complete run on December 26, 2026, on one Mac with an Apple processor, macOS, Node.js 24.18 and Temurin 25.0.4+7. The pictures for Linux were compared in the pinned container of CI, in a Linux machine on the same Mac. Before this milestone, CI had passed all six jobs for B-66 on `feature/language-sources`, on `develop` and on `main` (runs 51940993572, 51942229349 and 51943482180), so the milestone starts from a green `main`.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Documents | `pnpm docs:check` | 87 documents, every link and every quotation right |
| Code rules | `pnpm lint`, `pnpm lint:styles` | Passed, no warning |
| Types | `pnpm typecheck` | Passed, five projects and the examples |
| Unit and component tests | `pnpm test:coverage` | 1,534 of 1,534 passed, in 50 files |
| Translations | `pnpm i18n:report` | Passed: all 694 texts of the interface in both languages, and all seven lessons |
| Browser tests | `pnpm test:e2e` | 570 passed, 156 skipped on purpose, in 5.7 minutes |
| Budgets | `pnpm budget` | 15 of 15 passed |
| Pictures on macOS | `pnpm test:visual` | 83 of 83 passed, 146 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux` | 83 of 83 passed in the container of CI, 146 pictures, one of them new and none changed |
| Known vulnerabilities | `pnpm audit`, `pnpm audit deprecations` | None, and no deprecated package |
| Workflows | zizmor 1.33.1, offline, with its strictest set of rules | No finding |
| Secrets | gitleaks 8.30.1 over the 201 new and changed files and the commits | None, and no personal data or local path |

**Four runs ended before the one above.** The first stopped at the code rules, because of a type assertion in the parity test of the bank. The second passed, but its coverage showed two statements that `develop` covers and the milestone did not: the loader of the Java code of lesson 7.1 and the error for a manifest without a class. The tests written for them found four more labels that wrote `name: Type` in Java (JV10) and the gaps of JV11. The third stopped at the check of the documents, because the backlog linked to this report before it existed, so the code checks ran on their own. That fourth run was stopped in the browser tests, because the captions of TypeScript (JV12) changed while it ran. The run above checked the final code: code rules, types, the unit tests with coverage, the translations, the browser tests and the budgets, and formatting and the documents ran when this record was complete. Compared with `develop` before the milestone, the unit and component tests grew from 1,394 to 1,534. Of the 140 new ones, 94 are in `examples.test.ts`, which compiles the 63 files of Java with every warning as an error, runs the 37 programs that the compiler accepts, compares what they print with the manifests and checks the message of the compiler for the other 3. The rest are 23 in the parity tests, 5 for the adapters, 17 in the tests of the app and 1 for the sources. The browser tests grew from 564 to 570 passed, by the code step in Java at 320 pixels in two languages and three browsers, and the picture tests from 82 to 83.

### Coverage

|            | Before the milestone    | Now                     |
| ---------- | ----------------------- | ----------------------- |
| Statements | 99.31% (3,790 of 3,816) | 99.33% (3,860 of 3,886) |
| Branches   | 97.49% (2,837 of 2,910) | 97.52% (2,880 of 2,953) |
| Functions  | 99.51% (1,241 of 1,247) | 99.53% (1,271 of 1,277) |
| Lines      | 99.72% (3,273 of 3,282) | 99.73% (3,335 of 3,344) |

The column _Before_ was measured on `develop` in a separate working tree. The second run above, the first that completed, had two more statements uncovered than `develop`: the loader of the Java code of lesson 7.1, which no unit test called, and the error for a manifest that names no class. The tests written for them led to JV10 and JV11 of the review.

### Accessibility

- **Automatic:** axe finds no violation on any page that the tests open, in both languages and themes, also with text twice the usual size on a phone, in _Real life_ and in _Developer_.
- **Java at 320 pixels:** A new test opens the code step of every lesson in Java, in English and Arabic, and finds nothing cut off. The outputs of the compiler wrap below their label (JV3).
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) are unchanged, because no part of a lesson changed its behavior.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | Before | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 163.1 KiB | 163.6 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 164.5 KiB | 165.0 KiB | Same |
| Everything on the start page, English | 258.2 KiB | 258.7 KiB | 1,024 KiB |
| Scripts that a lesson adds after the start page, English | 29.0 to 59.0 KiB | 30.2 to 60.9 KiB | 150 KiB |
| Lighthouse, four categories | Not measured since the stabilization milestone | Not measured | 95, 100, 95, 95 |

The column _Before_ is B-66, which `develop` has. The start page grew by 0.5 KiB, all of it in the file of the icons and settings (`useMotionLevel`, from 4.9 to 5.3 KiB), which brings every adapter. Each lesson grew by 1.2 to 4.6 KiB in English and by 1.3 to 5.0 KiB in Arabic. Its code in Java comes only to a learner who chooses Java, and the files of the other languages did not change by a byte. What every learner downloads now are the texts of Java, 0.3 to 1.8 KiB in English and 0.4 to 2.2 KiB in Arabic, its sources, 0.5 to 2.5 KiB, the names of its files in the manifests, 0.1 to 0.2 KiB, and 0.2 KiB of shared code. Lesson 8.1 grew most, because 54 of the 168 texts that differ between the languages are its own. B-67 is to load only the texts and sources of the chosen language ([all measurements](../performance/budgets-and-results.md)).

### Pictures

146 pictures for each platform. One is new on each platform, the class of lesson 2.1 in Java, and both were looked at. No other picture changed on Linux. On macOS the assembly laboratory in developer mode differs in ten pixels, because the label of each player is one run of text now (JV10). Its text and its layout are the same, and with the old label the test passed again, so only that picture was renewed.

## Review of the code

The [review](phase-2-java-review.md) went through the milestone from the points of view of the earlier ones. It found no critical and no high defect. The five medium ones are three texts that were true only where an error appears while the program runs, ten labels that wrote `name: Type` in Java, four of them found only in the final check, outputs of the compiler that ran beyond the panel, and two captions of TypeScript that have said since December 22 and 24 that the program stops, although its compiler refuses the call. All five are repaired. Of seven low findings, six are repaired, and one stays open as B-67. This was a **self-review**. A review by another developer is pending.

## Reviews by people

None. The academic package asks to read every lesson with Java too. The [translation review](../curriculum/review-translation-ar.md) asks about «المترجم» for the compiler, which can also mean a person who translates. Both wait for the owner to find reviewers.

## Known limits

- The programs are compact source files. A learner who later meets `public static void main(String[] args)` in a book sees more ceremony, and the lessons do not explain it yet.
- `Watch.java` uses the class-file API, which is final since JDK 24 and may change with a later JDK. Dependabot updates the pinned action, not the version of the JDK, so the JDK of CI is raised by hand.
- Each lesson downloads the texts and sources of all four languages, also for a learner who chose one (JV9, B-67).
- The Java texts and the new captions of TypeScript were translated into Arabic by AI.
- The pages of the JEPs about compact source files could not be read, because their site refused the tool. No claim rests on them.
- Lighthouse was not run for the lessons since the stabilization milestone. On December 26, 2026 the registry listed Lighthouse 13.9.1 as the newest version. It needs `puppeteer-core` 26.2.0 or newer, and the newest, 26.3.0, still pins `chromium-bidi` 157.0.8090-0, which shows a trust downgrade that pnpm rates as a possible takeover of the package. Because nothing had changed, the installation was not tried again, and nothing overrides the rule ([Lighthouse](../performance/budgets-and-results.md#lighthouse)).
- C# and C++, the other languages of phase 2, follow with B-17.

## What remains

C# and C++ (B-17), the texts and sources of the chosen language (B-67), lessons 8.2 to 8.5 (B-62), a word and its number on one line (B-59), the moved sources (B-60), room on the start page for every planned lesson (B-61), practical exercises (B-18), modules and lessons in the left panel together with buttons that stay below the caption (B-19, B-39), and the lessons 3.2 to 7.4 (B-36, B-37, B-48, B-51, B-55).

## Recommended next phase

**C# on a branch `feature/<name>`.** C# is compiled like Java, so the compiled code panel, the refused programs and the texts that choose by language carry over. Its runners need their own way to watch the classes. Read [what the fourth programming language taught](../curriculum/lesson-format.md#what-the-fourth-programming-language-taught) first, especially the tables of tests that list the languages one by one.
