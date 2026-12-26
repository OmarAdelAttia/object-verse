# Review of phase 2: Java as the fourth programming language

**This is a self-review by AI.** The same AI added Java and reviewed it from the points of view that the owner asked for: architecture, academic accuracy, accessibility, security and performance, and in addition frontend, backend, tests, motion and translation. No architect, professor, accessibility specialist, security engineer, translator or other person has reviewed it. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 26, 2026. **Object:** The second part of B-17: the Java adapter, the classes and programs of the seven lessons in Java, a Java text for each of the 168 texts with variants in English and Arabic, the branches of the dictionaries, the runners of the parity tests in Java, the JDK in CI, and every change outside them that Java needed, after B-66. The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with JV, so that they do not mix with earlier findings.

**Result:** No known critical or high defect is left. The review found five medium defects and repaired all five: three texts that were true only where an error appears while the program runs, ten labels in six lessons that wrote `name: Type` in Java, four of them found only in the final check, outputs of the Java compiler that ran beyond the panel and the edge of a phone, and two captions that have said since December 22 and 24 that a TypeScript program stops, although its compiler refuses the line first. Of seven low findings, six are repaired. One stays open as B-67: each lesson loads the texts and sources of all four languages. One finding concerns what was there before Java, listed [at the end](#found-in-earlier-lessons).

## Principal software architect

Java is the fourth language of [ADR 0022](../decisions/0022-programming-languages.md), and the first whose programs run only after the compiler has accepted them. TypeScript is checked by its compiler too, but Node.js runs it by erasing its types, also where the check fails. [ADR 0026](../decisions/0026-java-compact-files-and-watched-classes.md) decides three things: the programs are compact source files with `void main()`, the runners in Java watch the classes of a lesson through the class-file API of the JDK, and the construction of an object is one ordered list of the fields set and the constructors returned. The adapter needed two more words of the syntax that each adapter spells: `typedName`, which Java writes as `Truck truck`, and `extendsClause`. Java writes each class in a file of its own, so a lesson has a list of class files, and `classFileWith` finds the file that holds a part of the code. A program that the compiler refuses on purpose has `compilerError` instead of `output` in its manifest, and the code panel says "The compiler refuses it".

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| JV6 | Low | The test of the examples set its own flags of `javac`, beside those of the parity tests: messages in English, every warning, and warnings as errors. A change in one place would have compiled the examples and the classes of the parity tests differently | `examples.test.ts`, `test/java.ts` | One constant `JAVAC` in `test/java.ts`, which every compilation uses | `examples.test.ts` and the seven parity tests pass with it |

## Senior frontend engineer

The list of languages has a fourth choice, and the page needed no change for it, because B-65 made it a list. Each lesson loads the code of the chosen language only, so the Java code arrives when a learner chooses Java. _Developer_ mode writes each name as the language declares it, and a long message of the compiler wraps below its label.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| JV2 | Medium | Six places in five lessons wrote the label of an object as `name: Type`, as Python, TypeScript and JavaScript do: the objects of lessons 3.1, 4.1, 5.1 and 6.1, and the library and the names of the house and the team in lesson 7.1. Java declares the type first, `Truck truck` | `BankStage.tsx`, `CoffeeStage.tsx`, `VehicleBay.tsx`, `CheckoutStage.tsx`, `LibraryLab.tsx`, `AssemblyStage.tsx` | `syntax.typedName` of the adapter writes the label | The Java tests of lessons 3.1 to 6.1 ask for `CashBox box`, `BeanMachine beans`, `Truck truck` and `Card card`. The names of lesson 7.1 got their test only in the final check (JV10) |
| JV4 | Low | After a label in the type-first order, ` extends BankTransfer` would read as if the name extended a class: `InstantTransfer instant extends BankTransfer` | `checkoutPicture.ts`, `java.ts` | `syntax.extendsClause`: Java names the class again, `InstantTransfer extends BankTransfer`, and TypeScript and JavaScript keep `extends BankTransfer` | `paymentLesson.test.tsx` in Java and TypeScript |
| JV3 | Medium | The message of the Java compiler, four lines in lesson 5.1, ran under the panel beside the code on a desktop, and beyond the edge of a phone. The outputs kept every space and broke no line. Found when the app was run in Java at the owner's request | `ProgramView.module.scss` | An output moves below its label when it is long, and wraps its own lines | `accessibility.spec.ts` opens the code step of every lesson in Java at 320 pixels, in English and Arabic, and the check of cut-off content measures `samp` too. With the old style both tests failed, at outputs of lessons 5.1, 6.1 and 7.1 |
| JV10 | Medium | Four more labels wrote `name: Type` in Java: the books of the library and the players of the team in lesson 7.1, and the shared document and the copy in lesson 8.1. They were plain strings, `'own: Document'`, and JSX text, `{player}: Player`, so a search for the labels of the adapter missed them. Found in the final check: the coverage of the branch was compared with that of `develop`, and the Java code of lesson 7.1 was the only one that no unit test loaded, because no test of that lesson chose Java | `LibraryLab.tsx`, `AssemblyStage.tsx`, `DocumentLab.tsx` | `syntax.typedName` writes them too. A search for both forms found no other | The tables of `assemblyLesson.test.tsx` and `memoryLesson.test.tsx` have a row for Java, which asks for `House house`, `Player sam`, `Library library`, `Book novel`, `Book atlas`, `Document shared` and `Document own`. Each fix undone fails its row |

## Senior backend engineer

The 40 programs are compact source files in 63 files, 1,446 lines, compiled by `javac` 25 with every warning as an error. `examples.test.ts` runs each program and compares what it prints with the manifest, and a program that the lesson shows refused must fail with exactly the message that the panel shows. Nine runners in Java, with two shared classes, 993 lines, read one action per line, and the seven parity tests give the same requests to the simulations and to the Java classes. `Watch.java` loads the classes of a lesson with a child-first class loader and adds a call at the start of each watched method and before each field assignment and each return of a constructor, so the files that learners read stay as they are.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| JV5 | Low | With a JDK older than 25, every compact source file failed with messages of that JDK, which did not say that Java 25 is needed | `test/java.ts`, `examples.test.ts` | `expectCompiled` names the JDK that is needed and the version found when a compilation fails | A fake `javac` 21 made the test say "the JDK 25 is required to verify the Java examples, not javac 21.0.5" |

## Security engineer

Java brings no new kind of input. The programs are shown and never run in the browser ([ADR 0011](../decisions/0011-no-code-execution.md)). Only the tests run them, with the JDK of the test run, from files of the repository. CI installs the JDK with `actions/setup-java` 6.3.0, pinned to its commit, and the exact build Temurin 25.0.4+7 with `verify-signature: true`, so a download whose signature does not verify stops the job. zizmor finds nothing in the workflows. No npm package was added. The secret scan, the search for personal data and local paths, and `pnpm audit` are listed in the [report](phase-2-java-report.md#tests).

## QA automation engineer

The journeys of the checkout and of the research laboratory read the code in TypeScript and then in Java and answer the quiz with the texts for Java. A new reference picture shows the class of lesson 2.1 in Java on both platforms. Every Java parity runner was broken on purpose once, and each break failed its test. Each repair of this review was undone once as well, and each made its new test fail.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| JV7 | Low | Four gaps showed while Java was added: the check of cut-off content did not measure outputs, no journey loaded Java, no test rendered the label of a refused program, and the test of the highlighted parts of lesson 2.1 did not choose Java | `accessibility.spec.ts`, `payments.spec.ts`, `memory.spec.ts`, `vehicleLesson.test.tsx`, `lesson.test.tsx` | `samp` is measured. The journeys of lessons 6.1 and 8.1 end in Java. The test of the vehicle family renders the bus that forgets `super` in Python, TypeScript and Java. The highlight test chooses Java | Each new check failed once without its repair, for example when ProgramView ignored `isRefused` or a region marker was removed from `Car.java` |
| JV11 | Low | Nine tables of tests listed the languages one by one and stopped at JavaScript. Five had a test of Java beside them. The other four never chose Java: two in lesson 7.1, one in lesson 8.1, and the media player of lesson 6.1. Neither did the narration of lesson 8.1, nor the tests of _Developer_ mode and of the recorded program of lesson 2.1. No test asserted an Arabic text for Java, and no test covered the error for a manifest without a class | `assemblyLesson.test.tsx`, `memoryLesson.test.tsx`, `paymentLesson.test.tsx`, `lesson.test.tsx`, `codeArrival.test.tsx` | A row for Java in the four tables, Java in the narration in English and Arabic, Java in lesson 2.1, and a test for a manifest without a class. The [lesson format](../curriculum/lesson-format.md#what-the-fourth-programming-language-taught) says how to find such tables when the next language comes | Undoing the fixes of JV10, writing `'override play()'` in the media player, removing the Java branch of the collector, or removing the guard of the manifest each fails a test |

## Accessibility specialist

The fourth choice is one more entry of the list, so the keyboard and a screen reader reach it like the others. The outputs of the compiler wrap instead of running beyond the edge (JV3), and the new test checks every lesson in Java at 320 pixels in both languages. axe finds no violation on any page that the tests open. No person has tested Java with a screen reader. The [checklists](../accessibility/manual-checklists.md) are unchanged, because no part of a lesson changed its behavior.

WCAG 2.2 AA is the target. We do not claim to conform to it.

## Performance engineer

Each lesson loads the code of the chosen language only, so a learner of Python does not download Java. The texts and the sources of a lesson, however, come with all four languages.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| JV9 | Low | Java added 0.3 to 1.8 KiB of texts to each lesson in English, and 0.4 to 2.2 KiB in Arabic, and 0.5 to 2.5 KiB of sources, which every learner downloads. C# and C++ would add as much again | The text and reference files of each lesson | Open as B-67: the texts and sources of the chosen language only, measured with Java, before phase 7 at the latest | `pnpm budget` passes. The [measurements](../performance/budgets-and-results.md) list the sizes |

## Creative director

No movement changed. The pictures follow the language through the adapter, so Java shows its own words in the same frames. The labels in the type-first order are as long as before, and the house, the team and the library keep their layout on a phone. One reference picture is new on each platform, the class of lesson 2.1 in Java, so that a picture shows code in Java from the start, unlike JavaScript (J9 of its review). On macOS the assembly laboratory in developer mode differs in ten pixels, because the label of each player became one run of text, as the labels of the rooms did with J1. Its text and layout are the same, and the old label passes the old picture. On Linux it did not change.

## Computer science professor

Every new statement about Java rests on the documentation of Oracle for Java SE 25, mostly the Java Language Specification, read on December 26, 2026, or on `javac` 25.0.4 and its messages. The pages of the JEPs about compact source files could not be read, because their site refused the tool. No claim rests on them: the claims cite JLS 7.3 and 8.1.8.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| JV1 | Medium | Three texts said what happens while the program runs: the caption of the car that cannot load in lesson 5.1, the caption of the missing step in lesson 4.1, and the note that the balance "has a getter and no setter" in lesson 3.1. In Java the compiler refuses the program, so nothing runs, and the balance is a private field with a getter | The dictionaries of lessons 3.1, 4.1 and 5.1 | A branch for each language in the `{language, select}` of each text. Java says "The compiler refuses the program, so it never runs", with JLS 15.12.1 and 15.12.2.1 in the claims | The Java tests of lessons 3.1, 4.1 and 5.1 assert the sentences |
| JV8 | Low | Twelve rows of the [claims and sources](../curriculum/claims-and-sources.md) named only the checks of the other languages, although the lessons now state the same facts for Java | `claims-and-sources.md` | Each row names the check of Java: a section of the JLS, the compiler or a parity test. 36 new rows cover statements about Java, 170 in all | `pnpm docs:check`, and the test that finds each source of a lesson in its part of the table |
| JV12 | Medium | The captions of lessons 4.1 and 5.1 said in TypeScript that the program stops, while the concepts and claims 13 and 18 say that the TypeScript compiler refuses the call before the program runs, and the code line above the caption showed `// error TS2339` | The dictionaries of lessons 4.1 and 5.1, in English and Arabic | TypeScript has a branch of its own: "The compiler refused the first line of the program" and "The compiler refuses the call before the program runs". JavaScript and Python keep the sentence about the program that stops | The TypeScript rows of the tests of both lessons assert the captions, and bringing back the old sentence fails them |

## Translation

AI wrote the Java text of each of the 168 texts with variants, 38 of which all languages shared before, and the Java branches of the dictionaries, in both languages. The [translation review](../curriculum/review-translation-ar.md) asks about «المترجم» for the compiler, which can also mean a person who translates, and lists «المُصرِّف» beside it. It asks a reader to go through the lessons once more with Java. No person has read the Arabic texts for Java.

## Found in earlier lessons

| Item | Found | Plan |
| --- | --- | --- |
| JV12 | The captions of lessons 4.1 and 5.1 said in TypeScript that the program stops, since December 22 and 24 | Repaired with this milestone, in a commit of its own |

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | One new decision, compact source files and watched classes ([ADR 0026](../decisions/0026-java-compact-files-and-watched-classes.md)). The adapters spell two more words, a lesson may have one file for each class, and a program may be refused on purpose |
| Duplicate logic | The rules exist five times on purpose: in the engine and in four languages. The parity tests keep them equal |
| Accessibility | Automatic checks pass, also at 320 pixels in Java. This is not a claim of conformance |
| Academic accuracy | Every statement about Java rests on the JLS for Java SE 25, the API of the JDK or the compiler. Three texts and ten labels that were true only for the other languages are repaired, and two older captions in TypeScript |
| Speed | The code of Java comes only to those who choose it. Its texts and sources come to everybody, which B-67 changes |

## What this review cannot say

Whether `void main()` and `IO.println` are a fair first view of Java for a learner who later meets `public static void main(String[] args)`, which the review package asks an instructor. Whether a beginner understands that the compiler refuses a program that never runs, and why the same mistake stops a Python program only when the line runs. Whether «المترجم» is clear to Arabic students. These need the reviews by people and the test with students.
