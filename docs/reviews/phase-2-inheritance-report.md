# Report of phase 2: the lesson _Inheritance_

The third lesson of phase 2, lesson 5.1, built on December 22, 2026, after the [lesson _Abstraction_](phase-2-abstraction-report.md) and the repair of the quiz answers.

**In short:** Learners can now take a vehicle family apart in nine steps. A car, a motorcycle and a truck share everything that `Vehicle` writes once. Building a truck shows `Vehicle` set its part before `Truck` adds its cargo bed, and every call climbs visibly from the class of the object to the method that runs: the car's horn is found in `Vehicle`, the motorcycle's own _Accelerate_ replaces the inherited one, and the truck's horn calls the one of `Vehicle` with `super` before it adds its own. Loading the car fails, because methods pass down and never sideways. Bus tickets are the new example: a new fare in `Ticket` changes three of four prices, and the price of a student ticket climbs two levels. The lesson runs in English and Arabic, with the keyboard alone and without movement, and its classes in Python and TypeScript, the tickets included, behave exactly like the animation. All automated checks pass, among them 715 unit and component tests, 243 browser tests and 90 reference pictures on each platform. The review found seven medium defects and repaired six, among them two statements that were wrong for Python and an Arabic definition that said the opposite of the English one. One remains: on a laptop the family is taller than the column beside the text. No person has reviewed the lesson.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Resolve the situation of Git safely, with a backup, the right author, `--force-with-lease` only with permission, a fresh clone and CI on GitHub | Done on December 22, 2026, before this lesson. The tag `backup/first-push-2026-12-21` keeps the first push, the history starts with one commit under the owner's no-reply address, and CI passed on GitHub | [Report of lesson 4.1](phase-2-abstraction-report.md#what-was-asked-and-what-was-done), [GitHub guide](../deployment/github.md#the-first-commit) |
| 2 | Commit and push the lesson _Abstraction_ | Done: `dbaaf6e` on `feature/abstraction-lesson`, merged into `develop` and `main` after all six jobs passed | [Report of lesson 4.1](phase-2-abstraction-report.md#results) |
| 3 | Continue phase 2 with inheritance | Done as lesson 5.1: nine steps of about 20 minutes, a vehicle family whose calls climb visibly through the classes, a truck built in two parts, bus tickets as a new example, seven terms, seven quiz questions and three interview questions | [Storyboards 13 to 15](../animations/storyboards.md#storyboards-of-version-04), [curriculum](../curriculum/curriculum.md#module-5-inheritance), [analogy](../curriculum/analogies.md#fundamentals) |
| 4 | Improve what exists along the way | Quiz answers that name code show it as code, in every lesson. The lessons share one number format. The state table names a field that an object does not have. Every journey chooses answers by the words that the page shows. A parity test covers the tickets, and a test asks the compiler for the error that the lesson names | [Review](phase-2-inheritance-review.md) |
| 5 | Keep the teaching quality: no programming needed, real examples, misconceptions, sources | Kept. Each of the seven terms has a mix-up, the lesson says where the comparison with vehicles ends, and the table of claims lists 22 statements, 19 of them with a source whose passage was read and three open for a reviewer. The review corrected what the lesson said about private fields in Python and about inherited constructors, the reversed Arabic definition of a subclass, and four sentences that said more than the code shows | [Claims and sources](../curriculum/claims-and-sources.md#lesson-51-inheritance) |
| 6 | Work in `feature/*` branches with small commits, push, check CI, and merge into `main` only after the checks | Followed. The lesson is built on `feature/inheritance-lesson`, in commits of their own for the rules, the programs, the content, the page, the tests and the documents | [Results](#results) |
| 7 | Lower no limit, keep the Lighthouse problem documented, and bypass no rule of the supply chain | Kept. Coverage thresholds, budgets and rules are unchanged. pnpm still refuses Lighthouse 13.9.1, and nothing overrides that | [Lighthouse](../performance/budgets-and-results.md#lighthouse) |
| 8 | Invent no review, feedback, result or measurement | Kept. Reviews by people are pending | [Known limits](#known-limits) |

## Decisions

No new decision record. The vehicles follow five that exist: rules in a package without screen code ([0003](../decisions/0003-simulation-engine.md)), frozen snapshots for time travel ([0004](../decisions/0004-timeline.md)), programs that are shown and not run ([0011](../decisions/0011-no-code-execution.md)), movement in CSS that the recorded step starts ([0015](../decisions/0015-animation.md)) and one page for all lessons ([0016](../decisions/0016-lesson-architecture.md)). Four choices inside the lesson shape what it teaches:

1. **A call climbs.** The picture outlines each class that a call looks at, from the class of the object up, and marks _Not here_ until it finds the method. This is how Python and TypeScript look up a method in a hierarchy without multiple inheritance, and it makes overriding and `super` the same movement: a call that stops early, and one that is sent one class higher on purpose.
2. **One object, built in parts.** Building a truck shows two constructor parts of one object, `Vehicle` first and the cargo bed last, instead of a vehicle inside a truck. The parity test compares this order with the classes in Python while their constructors run.
3. **Methods pass down, never sideways.** Every vehicle offers _Load_, also the car. The call looks in `Car` and in `Vehicle`, finds nothing and stops with an error. The code panel says how each language refuses: Python with `AttributeError` when the line runs, TypeScript before the program runs.
4. **One fare for the transfer step.** Both parts of the step show the same ticket classes, so they share the one fare of `Ticket`. It is a choice in the step, like the transparent housing of lesson 4.1, so the timeline does not record it.

## Files

What the commits of the lesson contain, counted by `git status` before them, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 51: the rules of the vehicles and the tickets with their test (5), the programs in Python and TypeScript with their list (15), the parity test (2), the texts, sources and interface texts of the lesson (6), its folder in the app (18), its tests (3), and this report with its review (2) |
| Reference pictures | 40 new and 18 changed, half of each for macOS and for Linux |
| Changed | 50, and one moved: the number format went from the folder of lesson 4.1 to `apps/web/src/i18n`. They are documents (27), tests (11), the curriculum (3), the code of the app (6, three of them files of lesson 4.1 that import the moved format), the texts of the interface (2) and the exports of the engine (1) |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/inheritance
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)).

## Results

Complete run on December 22, 2026, on one Mac with an Apple processor, macOS, Node 24.18. The pictures for Linux were made and compared in the pinned container of CI, in a Linux machine on the same Mac.

**After the commit,** on December 24, 2026: CI passed all six jobs on GitHub for the last commit of the lesson, `cc756cd`, on `feature/inheritance-lesson`, on `develop` and on `main`, including the comparison of the 90 Linux pictures on GitHub's arm64 runner. A fresh clone of `main` from GitHub then passed `pnpm install --frozen-lockfile`, `pnpm verify`, `pnpm test:visual` and `pnpm audit` on the Mac, with the same numbers as below.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Links, anchors and code quotations in documents | `pnpm docs:check` | Passed, 69 documents |
| Code rules, style rules | `pnpm lint`, `pnpm lint:styles` | No error, no warning |
| Types | `pnpm typecheck` | No error in the five workspace projects, the root and the example programs |
| Unit and component tests | `pnpm test:coverage` | 715 of 715 passed, 34 files |
| Translations | `pnpm i18n:report` | English and Arabic 434 of 434, all four lessons |
| Journeys in Chromium, Firefox, WebKit | `pnpm test:e2e` | 243 passed, 60 skipped on purpose |
| Budgets | `pnpm budget` | 9 of 9 passed |
| Pictures on macOS | `pnpm test:visual` | 47 of 47 passed, 90 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux` | 47 of 47 passed, 90 pictures, in a second run after the pictures were made |
| Known vulnerabilities | `pnpm audit` | None found |
| Deprecated packages | `pnpm audit deprecations` | None found |
| Secrets in the changed files and the commits of the branch | `gitleaks dir`, `gitleaks git` | None found |

The 60 skipped tests are the automatic accessibility rules in Firefox and WebKit. They give the same answer in every browser, so they run only in Chromium.

**The first two complete runs failed, because of the tests and not of the app.** The first stopped at the formatting check, because Prettier had not formatted the Arabic text of the lesson. The second found six failing journeys of the bank in all three browsers: this branch still stood on the commit before the repair of the quiz answers, so the bank chose an answer by its old text with backticks. After the branch was moved onto `develop`, which has the repair and its tests, the third run passed. Before that, the review found a type error in the new parity test that `pnpm typecheck` would have reported (finding I12 of the [review](phase-2-inheritance-review.md)).

Compared with `develop` before this lesson, the unit and component tests grew from 589 to 715, the browser tests from 255 to 303, the budget tests from 7 to 9 and the picture tests from 36 to 47, with 90 pictures instead of 70 for each platform.

### Coverage

| Measure    | Result                 | Required                                                 |
| ---------- | ---------------------- | -------------------------------------------------------- |
| Statements | 99.0% (2,573 of 2,599) | 90% in packages, 85% in shared components, 80% elsewhere |
| Branches   | 96.8% (1,750 of 1,807) | Same                                                     |
| Functions  | 99.3% (879 of 885)     | Same                                                     |
| Lines      | 99.6% (2,219 of 2,228) | Same                                                     |

### Accessibility

- **Automatic:** axe finds no violation on any page, in both languages and themes, nor in the states of the vehicles that only appear after an action: a built family, a call that found nothing, the developer mode and the tickets after a new fare.
- **Screen readers:** The parts of each row of the picture are separated by spaces as text, so a screen reader no longer hears "6 wheels0 km/h". Each mark says _ran first_, _ran second_ or _Not here_ in words, and every call ends in one sentence of the caption.
- **Keyboard:** The vehicle family and the tickets can be used without a pointer, in three browsers.
- **Reduced movement:** The parts of the truck and the marks of a call appear one after another without moving, and no readout changes before its turn. Two reference frames check this for a call.
- **High contrast:** A new reference picture takes both blueprints after a call that found nothing, in Firefox with replaced colors. Every state stays readable without color.
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) now contain a path through the vehicles.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | Lesson 4.1 | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 161.0 KiB | 161.8 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 162.3 KiB | 163.1 KiB | Same |
| Everything on the start page, English | 256.0 KiB | 256.9 KiB | 1,024 KiB |
| Scripts that _Classes and objects_ adds, English | 57.6 KiB | 57.6 KiB | 150 KiB |
| Scripts that _Encapsulation_ adds, English | 30.3 KiB | 30.3 KiB | 150 KiB |
| Scripts that _Abstraction_ adds, English | 29.2 KiB | 29.5 KiB | 150 KiB |
| Scripts that _Inheritance_ adds, English | – | 33.5 KiB | 150 KiB |
| Lighthouse, four categories | Not measured for the bank and the coffee machines | Not measured for the bank, the coffee machines and the vehicles | 95, 100, 95, 95 |

The column _Lesson 4.1_ was measured again on `develop` the same day, with the same results as in its report. The vehicles cost a little more script than the bank and the coffee machines, 58 percent of what the car lesson costs. They need no animation library, but they have two pictures, the family and the tickets. Opened directly by a link, they need 244.2 KiB in English and 334.0 KiB in Arabic, less than the other lessons, because their first step shows no code and the code font arrives later. The start page grew by 0.8 KiB: it loads the outline of one more lesson, and the router, the loader of lesson contents and the translations know one more. The coffee machines grew by 0.3 KiB, because the number format that they now share with the vehicles comes in a small file of its own. Lighthouse was not run: pnpm refused version 13.9.0 on December 21, 2026, and version 13.9.1 at the start of this lesson, because of a trust downgrade in one of their dependencies, and we did not override that. These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

### Pictures

90 pictures for each platform. Of them, 20 are new: the vehicles at 390, 768 and 1440 pixels, in Arabic and dark at two sizes, in _Developer_ mode, the tickets, the blueprints in Firefox with replaced colors, five frames each of the truck while it is built and of a call that climbs from `Car` to `Vehicle`, and two frames of that call with reduced movement. Each was looked at on both platforms. On Linux, the constructor of the truck takes one line more in the frames, because the font is a little wider there, and its card grows with it.

9 earlier pictures changed on each platform: five of the start page, three of the roadmap, and the picture of a page that is still loading, which shows the roadmap. They were compared with the committed ones and differ only where this lesson changed something shared: the start page says "Four lessons are open, 15 modules are planned" and links _Inheritance_, the introduction of the roadmap names four lessons, and the roadmap has a button for the fourth lesson, which makes it 50 pixels longer, 81 on a phone. The other 61 are unchanged, byte for byte.

## Review of the code

The same AI reviewed the lesson and recorded [23 findings](phase-2-inheritance-review.md).

| Severity | Found | Repaired | Open |
| -------- | ----- | -------- | ---- |
| Critical | 0     | 0        | 0    |
| High     | 0     | 0        | 0    |
| Medium   | 7     | 6        | 1    |
| Low      | 16    | 14       | 2    |

The medium ones are two fares in one step, the backticks in quiz answers, words that ran together for screen readers, two statements about Python, an Arabic definition that said the opposite of the English one, and the height of the family on a laptop, which stays open. This was a **self-review**. A review by another developer is pending.

## Reviews by people

All pending, as after [phase 1](phase-1-report.md#reviews-by-people). Lesson 5.1 is now part of the [academic review package](../curriculum/review-academic.md), with eleven questions, and of the [translation review](../curriculum/review-translation-ar.md). Its texts are drafts, and the app says so.

## Known limits

- No instructor, translator, accessibility tester or student has seen the lesson.
- There is no license, and the rules for `main` on GitHub are not set yet ([settings](../deployment/github.md#settings-after-the-first-push)).
- Lighthouse, movement and memory were not measured for the bank, the coffee machines and the vehicles.
- The Figma file has no screen of the bank, the coffee machines or the vehicles. The [reference pictures](../../tests/visual/baselines/darwin-arm64/vehicles-desktop.png) and storyboards stand in.
- On a laptop with 1440 × 900 pixels, the family, its caption and its buttons are taller than the column beside the text (I9, B-46). Firefox breaks `km/h` after the slash in narrow cards (I10, B-47). On a phone, the state table of three vehicles scrolled sideways and cut off the column of the truck (I14). That was repaired afterwards with B-49 ([ADR 0020](../decisions/0020-state-table-layout.md)). Three statements wait for the reviewer: the names of the kinds of inheritance, overloading and the advice.
- Three low findings of lesson 4.1 and six of lesson 3.1 are still open.
- Phase 2 has three of its lessons. Navigation by modules in the left panel (B-19) and the rest of modules 3, 4 and 5 (B-36, B-37, B-48) are still to come.
- The `package.json` files still say 0.1.0. Versions and the dates in the changelog are set when a version goes online.

## What remains

1. **Owner:** The rules for `main` and the other settings on GitHub ([list](../deployment/github.md#settings-after-the-first-push)).
2. **Owner:** Choose a license.
3. **Owner:** Reviewers for the four lessons, a test with a screen reader and a real phone, and the decision about the test with students.
4. **Owner:** A Figma seat that allows more calls, or the [steps by hand](../design/figma-handoff.md#still-to-do-by-hand).

## Recommended next phase

**Phase 2 goes on** in the order that the owner decided on December 22, 2026: polymorphism with the checkout (B-14), object relationships in the assembly laboratory (B-15), the memory visualizer (B-16), then the rest of phase 2. Polymorphism can build on the vehicle family, because a call that finds the method of the object's class is dynamic dispatch. Before it, the workbench for tall pictures (B-46) deserves a look, because the checkout will show four payment methods side by side. Start from the [outline](../animations/storyboards.md#outlines-of-the-planned-experiences) and from [what the fourth lesson taught](../curriculum/lesson-format.md#what-the-fourth-lesson-taught).
