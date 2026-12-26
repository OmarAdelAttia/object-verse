# Report of phase 2: JavaScript as the third programming language

**In short:** Every lesson now offers its code in JavaScript too. The switch of the code panel shows Python, TypeScript and JavaScript, and the classes, the programs, the explanations of _Developer_ mode, the parts of the code, the quiz and the interview follow the choice, in English and Arabic. JavaScript is the first language that lacks words the lessons teach: it has no interfaces, no `protected`, no `override` and no declared types. Where a lesson needs one of them, it shows what JavaScript programmers write instead, a comment, an underscore or a JSDoc comment, and says that nothing in the language checks it. Where TypeScript refuses a line before the program runs, JavaScript runs it and throws, and its program proves that. The 7 classes and 40 programs run with Node.js 24 in CI, and the parity tests give the same requests to the simulation and to the classes in all three languages.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Continue phase 2 in the planned order, with the other languages of the brief | Done for JavaScript, the first of the four languages of phase 2 (B-17, [ADR 0022](../decisions/0022-programming-languages.md)): an adapter, 7 classes and 40 programs, a JavaScript text for each of the 130 texts with variants in English and Arabic, and the branches of the dictionaries | [Backlog B-17](../product/backlog.md#phase-2-core-concepts), [compatibility matrix](../curriculum/language-compatibility.md) |
| 2 | For a missing feature, the closest idiomatic alternative, and its difference explained | A comment for a contract, an underscore for a helper of the subclasses, no mark for overriding, a JSDoc comment for a declared type, and `// throws TypeError` where TypeScript reports an error of its compiler. The lessons say what each stand-in promises, and the tests compare the contracts in comments with the TypeScript interfaces | [ADR 0023](../decisions/0023-javascript-stand-ins.md) |
| 3 | Improve what exists along the way | Each adapter spells the code that the pictures show, which they asked for by the name of the language before. The TypeScript tokenizer colors eight words of classes that it missed. Every row of a segmented control fills it when its choices wrap. Two wrong texts of lesson 5.1 are corrected in every language | [Review](phase-2-javascript-review.md) |
| 4 | Keep the teaching quality: no programming needed, real examples, misconceptions, sources | Kept. The lessons and their examples are the same, only their code has a third language. Six new statements of the claims and eight extended ones rest on ten new sources that were read, or on Node.js 24 | [Claims and sources](../curriculum/claims-and-sources.md) |
| 5 | Work in `feature/*` branches with small commits, push, check CI, and merge into `main` only after the checks | Followed on `feature/javascript`: the spelling of the adapters, the TypeScript words, the segmented control and the texts of lesson 5.1 each in a commit of its own, then the language with its tests and pictures, then this record | [Results](#results) |
| 6 | Lower no limit, keep the Lighthouse problem documented, and bypass no rule of the supply chain | Kept. Coverage thresholds, budgets and rules are unchanged. On December 26, 2026 the registry still listed `puppeteer-core` 26.3.0 with `chromium-bidi` 157.0.8090-0 under Lighthouse 13.9.1, and nothing overrides the rule that refuses it | [Lighthouse](../performance/budgets-and-results.md#lighthouse) |
| 7 | Invent no review, feedback, result or measurement | Kept. Reviews by people are pending | [Known limits](#known-limits) |

## Decisions

One new decision record, [0023](../decisions/0023-javascript-stand-ins.md): JavaScript writes what it lacks as comments and conventions, and the tests compare them with the code. It follows [ADR 0022](../decisions/0022-programming-languages.md), which gives each language its own texts and plans one language per milestone.

1. **Plain modules, no compiler.** The programs are ECMAScript 2022 modules, which Node.js runs as they are, without `// @ts-check`. A learner of JavaScript sees the language as it runs, and every module is in strict mode, so a write to a property without a setter throws, as lesson 3.1 says.
2. **A contract is a comment, and a test reads it.** JavaScript has no interfaces. The contracts of lessons 4.1 and 6.1 are comments that name each member as JavaScript calls it, and the parity tests compare every one of them with the interface of the same program in TypeScript.
3. **An underscore for `protected`.** The helpers of the subclasses are called `_speedUp` and `_send`, a convention that only asks other code to stay away. A private field would hide them from the subclasses too, which is not what `protected` means.
4. **Three buttons until the fourth language.** The switch stays a row of buttons, which fits in one row down to 320 pixels. The list of ADR 0022, and loading only the code of the chosen language, come together as B-65 before Java.
5. **The sources of every language stay visible for now.** A concept lists the sources of all languages, so learners of Python see two pages of MDN at the end of lesson 2.1. Showing those of the chosen language first belongs to the same change as B-65 (B-66).

## Files

What the commits of the milestone contain, counted by `git status` against the commit before them, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 53: the JavaScript adapter and the syntax that every adapter spells (2), the classes and programs in JavaScript (47), the helper that loads and runs them in the tests (1), the decision record, and this report with its review (3) |
| Reference pictures | 23 changed: 11 on each platform, and one more on macOS, the house of lesson 7.1 in developer mode |
| Changed | 106: documents (23), the texts and sources of the lessons (19), the app (25) and its tests (11), the language adapters (5) and their tests (9), the lists of programs (7), the browser tests (5), and the schema of the content with its test (2) |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/abstraction, then Developer and JavaScript
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
node content/code-examples/abstraction/javascript/serve.js   # a program of a lesson, run as CI runs it
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)).

## Results

Complete run on December 26, 2026, on one Mac with an Apple processor, macOS, Node.js 24.18. The pictures for Linux were made and compared in the pinned container of CI, in a Linux machine on the same Mac. Before this milestone, CI had passed all six jobs for the container fix on `fix/browsers-in-container`, on `develop` and on `main` (runs 51873369759, 51874708642 and 51876048708), so the milestone starts from a green `main`.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Documents | `pnpm docs:check` | 82 documents, every link and every quotation right |
| Code rules | `pnpm lint`, `pnpm lint:styles` | Passed, no warning |
| Types | `pnpm typecheck` | Passed, five projects and the examples |
| Unit and component tests | `pnpm test:coverage` | 1,347 of 1,347 passed, in 47 files |
| Translations | `pnpm i18n:report` | Passed: all 689 texts of the interface in both languages, and all seven lessons |
| Browser tests | `pnpm test:e2e` | 558 passed, 156 skipped on purpose, in 5.1 minutes |
| Budgets | `pnpm budget` | 15 of 15 passed |
| Pictures on macOS | `pnpm test:visual` | 80 of 80 passed, 143 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux --update` | 143 pictures made in the container of CI, each changed one looked at. CI compares them on GitHub's arm64 runner |
| Known vulnerabilities | `pnpm audit`, `pnpm audit deprecations` | None, and no deprecated package |
| Secrets | gitleaks 8.30.1 over the 182 new and changed files and the commits | None, and no personal data or local path |

Compared with `develop` before the milestone, the unit and component tests grew from 1,209 to 1,347: 94 in `examples.test.ts`, which runs the 47 files of JavaScript and compares what they print with the manifests, 26 in the parity tests, 8 for the adapters and 10 in the tests of the lessons. The browser tests stayed at 558, because the journeys that read code in TypeScript now read it in JavaScript as well. The review then made the test of the contracts read the comments of two short programs too (J4), without a new test, and after it formatting, documents, code rules, types and the unit tests with coverage ran again. The numbers above are those of that run.

### Coverage

|            | Before the milestone    | Now                     |
| ---------- | ----------------------- | ----------------------- |
| Statements | 99.23% (3,650 of 3,678) | 99.24% (3,674 of 3,702) |
| Branches   | 97.47% (2,817 of 2,890) | 97.47% (2,785 of 2,857) |
| Functions  | 99.40% (1,170 of 1,177) | 99.41% (1,192 of 1,199) |
| Lines      | 99.71% (3,147 of 3,156) | 99.71% (3,173 of 3,182) |

The code has 33 branches fewer than before, because the pictures no longer ask for the name of the language (J1), and TypeScript and JavaScript share one writer of statements.

### Accessibility

- **Automatic:** axe finds no violation on any page that the tests open, in both languages and themes, also with text twice the usual size on a phone, in _Real life_ and in _Developer_.
- **The switch:** It is a group of radio buttons, so the arrow keys reach the third choice like the other two, and a screen reader announces it as one of three. With the largest text on a phone its choices wrap, and each row fills the control (J2).
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) are unchanged, because no part of a lesson changed its behavior.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | Before | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 162.1 KiB | 162.5 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 163.5 KiB | 163.9 KiB | Same |
| Everything on the start page, English | 257.5 KiB | 257.9 KiB | 1,024 KiB |
| Scripts that a lesson adds after the start page, English | 28.5 to 58.1 KiB | 28.9 to 58.7 KiB | 150 KiB |
| Lighthouse, four categories | Not measured since the stabilization milestone | Not measured | 95, 100, 95, 95 |

The column _Before_ is B-64, which `develop` has. The start page grew by 0.4 KiB, all of it in the file of the icons and settings (`useMotionLevel`, from 4.7 to 5.1 KiB), because the registry of the languages, which the settings and the code on the start page use, brings every adapter. Each lesson grew by 0.4 to 1.4 KiB in English and by 0.5 to 1.4 KiB in Arabic, the checkout most, because its programs are the longest. B-65 loads the code of the chosen language only ([all measurements](../performance/budgets-and-results.md)).

### Pictures

143 pictures for each platform, none new. Eleven changed on each platform, and each was looked at on both: the third choice of the switch in the code panel of lesson 2.1, the meter of lesson 3.1, the quiz with its feedback and the start page in five sizes and colors, two new sources at the end of the concepts of lesson 2.1 in dark Arabic on a desktop and a phone, and a row of the checkout that fills its control on a phone (J2). On macOS the house of lesson 7.1 in developer mode differs in nine pixels as well, because each room label became one run of text (J1). No picture shows code in JavaScript yet (J9).

## Review of the code

The [review](phase-2-javascript-review.md) went through the milestone from the points of view of the earlier ones. It found no critical and no high defect. The three medium ones are pictures that would have shown JavaScript in the spelling of TypeScript, a text of lesson 5.1 that said `brake` goes through a helper, and a first JavaScript text that said every method can be overridden. All three are repaired. Of eight low findings, five are repaired, among them the contracts in comments that no test read and two reserved words that the documents called unknown, and three stay open for B-65 and B-66. This was a **self-review**. A review by another developer is pending.

## Reviews by people

None. The academic package asks to read every lesson with JavaScript too, and has [three new questions](../curriculum/review-academic.md) about the stand-ins in lessons 4.1, 5.1 and 6.1. The [translation review](../curriculum/review-translation-ar.md) asks about the Arabic words for them. Both wait for the owner to find reviewers.

## Known limits

- The stand-ins promise nothing that the language checks. The lessons say so, and the tests keep the comments equal to the TypeScript code, but a learner's own program has no such test.
- Each lesson loads the code of all three languages, and the start page every adapter (J10). B-65 changes that before Java.
- No reference picture shows code in JavaScript (J9). The tokenizer is tested, and the journeys read the JavaScript texts.
- A concept lists the sources of every language, also for a learner who chose another one (J11, B-66).
- The 56 texts that JavaScript does not share with TypeScript or Python were translated into Arabic by AI.
- The Airbnb style guide could not be read, because the tool was not allowed to fetch it. No claim rests on it.
- Lighthouse was not run for the lessons since the stabilization milestone. On December 26, 2026 the registry listed Lighthouse 13.9.1 as the newest version. It needs `puppeteer-core` 26.2.0 or newer, and all four releases of `puppeteer-core` 26 pin `chromium-bidi` 157.0.8090-0, which shows a trust downgrade that pnpm rates as a possible takeover of the package. Because nothing had changed, the installation was not tried again, and nothing overrides the rule ([Lighthouse](../performance/budgets-and-results.md#lighthouse)).
- Java, C# and C++, the other languages of phase 2, follow with B-17.

## What remains

The list of languages and the code of the chosen one (B-65), then Java, C# and C++ (B-17), the sources of the chosen language (B-66), lessons 8.2 to 8.5 (B-62), a word and its number on one line (B-59), the moved sources (B-60), room on the start page for every planned lesson (B-61), practical exercises (B-18), modules and lessons in the left panel together with buttons that stay below the caption (B-19, B-39), and the lessons 3.2 to 7.4 (B-36, B-37, B-48, B-51, B-55).

## Recommended next phase

**B-65 on a branch `feature/<name>`, then Java.** B-65 replaces the switch with a list, loads only the code of the chosen language, measures the budgets of every lesson again and adds a picture of code in JavaScript (J9). The sources of the chosen language (B-66) fit the same change. Java then comes as the fourth language, with its compiler in CI. Read [what the third programming language taught](../curriculum/lesson-format.md#what-the-third-programming-language-taught) first.
