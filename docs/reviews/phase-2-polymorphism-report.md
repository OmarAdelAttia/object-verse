# Report of phase 2: the lesson _Polymorphism_

The fourth lesson of phase 2, lesson 6.1, built on December 24 and 25, 2026, after the [lesson _Inheritance_](phase-2-inheritance-report.md) and the state table for phones (B-49, [ADR 0020](../decisions/0020-state-table-layout.md)).

**In short:** Learners can now pay one bill at one checkout in nine steps. The checkout writes a single line, `payment.pay(bill)`, and a card, cash, a phone wallet and a bank transfer each answer with the `pay` of their own class: the bank approves the card, cash hands over notes and takes the change, the wallet shows a code, and the money of the transfer is pending until tomorrow. When their money runs out, each says no in its own words. Then a fifth way to pay joins without a change in the checkout: the instant transfer, a kind of bank transfer whose own `pay` replaces the inherited one, so its money arrives at once, and the picture shows the `pay` of the bank transfer that did not run. A media player is the new example: a radio station joins a playlist that does not change. The lesson runs in English and Arabic, with the keyboard alone and without movement, and its classes in Python and TypeScript behave exactly like the animation. All automated checks pass, among them 875 unit and component tests, 305 browser tests and 107 reference pictures on each platform. The review found seven medium defects and repaired six, among them a prediction that threw away what the learner had paid, rows that left no room for their names with large text, and two mix-ups that said more than the languages do. One remains: buttons with code in _Developer_ mode with large text on a phone (B-50). No person has reviewed the lesson.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Continue phase 2 in the planned order, with polymorphism after inheritance | Done as lesson 6.1: nine steps of about 20 minutes, a checkout that asks every way to pay with the same call, an instant transfer that overrides the `pay` it inherits, a media player as the new example, seven terms, seven quiz questions and three interview questions | [Storyboards 16 to 19](../animations/storyboards.md#storyboards-of-version-05), [curriculum](../curriculum/curriculum.md#module-6-polymorphism), [analogy](../curriculum/analogies.md#fundamentals) |
| 2 | Improve what exists along the way | A prediction keeps the work of the learner, the lessons share their beats, inline code in lesson texts breaks with large text, quiz questions show code as code in every lesson, and the tail of a speech bubble stays a triangle in the colors of the system, also in lesson 5.1. Before the lesson, the state table got a layout for phones (B-49) | [Review](phase-2-polymorphism-review.md) |
| 3 | Keep the teaching quality: no programming needed, real examples, misconceptions, sources | Kept. Each of the seven terms has a mix-up, the lesson says where the comparison with a checkout ends, and the table of claims lists 17 statements, 13 of them with a source whose passage was read, two checked by running code only and two open for a reviewer. The review corrected what the lesson said about how a call finds its method and about interfaces in Python, Java and C#, with two new sources | [Claims and sources](../curriculum/claims-and-sources.md#lesson-61-polymorphism) |
| 4 | Work in `feature/*` branches with small commits, push, check CI, and merge into `main` only after the checks | Followed. The lesson is built on `feature/polymorphism-lesson`, in commits of their own for the repair of the quiz questions, the shared beats, the tail in forced colors, the rules, the predictions, the page, the tests, the pictures and the documents | [Results](#results) |
| 5 | Lower no limit, keep the Lighthouse problem documented, and bypass no rule of the supply chain | Kept. Coverage thresholds, budgets and rules are unchanged. pnpm still refuses Lighthouse 13.9.1, and nothing overrides that | [Lighthouse](../performance/budgets-and-results.md#lighthouse) |
| 6 | Invent no review, feedback, result or measurement | Kept. Reviews by people are pending | [Known limits](#known-limits) |

## Decisions

No new decision record. The checkout follows five that exist: rules in a package without screen code ([0003](../decisions/0003-simulation-engine.md)), frozen snapshots for time travel ([0004](../decisions/0004-timeline.md)), programs that are shown and not run ([0011](../decisions/0011-no-code-execution.md)), movement in CSS that the recorded step starts ([0015](../decisions/0015-animation.md)) and one page for all lessons ([0016](../decisions/0016-lesson-architecture.md)). Five choices inside the lesson shape what it teaches:

1. **One call that never asks.** The checkout writes `payment.pay(bill)` and nothing else. It names no class and tests no type, so the picture shows the same bubble for every way to pay. The pitfall of the code step shows a checkout that asks for the type, treats the instant transfer like an ordinary one and fails for the wallet.
2. **Each class says yes and no in its own words.** The receipt prints what `pay` returned. A refusal is an answer of the class, not an error of the checkout, and it changes no money.
3. **Overriding shows what did not run.** When the instant transfer pays, its own `pay` fills, and the inherited `pay` of the bank transfer stands below it, crossed out beside _Did not run_. An ordinary bank transfer still runs its own.
4. **Rows instead of cards.** Five objects do not fit side by side, so each is a row, as on the checkout page of a shop. A wide stage lines the parts of the rows up in columns, and a narrow one stacks them. This is the way of [B-46](../product/backlog.md) for lessons with many objects.
5. **A prediction keeps the work.** Revealing the prediction adds the instant transfer to the workbench as the learner left it, instead of starting again. Every lesson can use this hook, `prepare`. The radio station of the media player, like the fare of lesson 5.1, lives outside the timeline and is not recorded.

## Files

What the commits of the lesson contain, counted by `git status` before them, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 50: the rules of the payments and the media player with their test (5), the programs in Python and TypeScript with their list (15), the parity test (2), the texts, sources and interface texts of the lesson (6), its folder in the app (14), shared components and styles (3: `BreakableCode`, the styles of rich text and the shared beats), its tests (3), and this report with its review (2) |
| Reference pictures | 32 new and 18 changed, half of each for macOS and for Linux |
| Changed | 58, and one moved: the beats went from the folder of lesson 5.1 to `apps/web/src/features/visualizer`. They are documents (28), tests (13), the code of the app (8, four of them files of lesson 5.1), the curriculum (3), the texts of the interface (2), the language adapters (2) and the engine (2) |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/polymorphism
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)).

## Results

Complete run on December 25, 2026, on one Mac with an Apple processor, macOS, Node 24.18. The pictures for Linux were made and compared in the pinned container of CI, in a Linux machine on the same Mac.

**After the commit,** on December 25, 2026: types, unit tests and the check of the documents passed at each of the nine commits of the lesson alone. CI then passed all six jobs on GitHub for the last commit, `fde4a51`, on `feature/polymorphism-lesson`, on `develop` and on `main`, including the comparison of the 107 Linux pictures on GitHub's arm64 runner. A fresh clone of `main` from GitHub then passed `pnpm install --frozen-lockfile`, `pnpm verify`, `pnpm test:visual` and `pnpm audit` on the Mac, with the same numbers as below. The clone was shallow, because a full clone broke off twice while it downloaded; its 765 files were the same as those of the commit.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Links, anchors and code quotations in documents | `pnpm docs:check` | Passed, 72 documents |
| Code rules, style rules | `pnpm lint`, `pnpm lint:styles` | No error, no warning |
| Types | `pnpm typecheck` | No error in the five workspace projects, the root and the example programs |
| Unit and component tests | `pnpm test:coverage` | 875 of 875 passed, 39 files |
| Translations | `pnpm i18n:report` | English and Arabic 526 of 526, all five lessons |
| Journeys in Chromium, Firefox, WebKit | `pnpm test:e2e` | 305 passed, 76 skipped on purpose |
| Budgets | `pnpm budget` | 11 of 11 passed |
| Pictures on macOS | `pnpm test:visual` | 59 of 59 passed, 107 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux` | 59 of 59 passed, 107 pictures, in a second run after the pictures were made |
| Known vulnerabilities | `pnpm audit` | None found |
| Deprecated packages | `pnpm audit deprecations` | None found |
| Secrets in the changed files and the commits of the branch | `gitleaks dir`, `gitleaks git` | None found |

The 76 skipped tests are the automatic accessibility rules in Firefox and WebKit. They give the same answer in every browser, so they run only in Chromium.

**A complete run failed once, because of the lesson.** The two browser tests with large text failed 12 times, in both languages and three browsers: the rows of the checkout left 36 pixels for their names, long code in the code step ran out of its line, and a quiz question showed its backticks (P5, P6 and P7 of the [review](phase-2-polymorphism-review.md)). After the repairs every check passed. A comparison of the budgets with `develop` then found that the media player had split React DOM out of the script of the start page (P12). After that repair the checks ran again, all green. One more complete run stopped at the check of the documents, because the backlog already linked this report and its review before they were written.

Compared with `develop` before this lesson, the unit and component tests grew from 725 to 875, the browser tests from 321 to 381, the budget tests from 9 to 11 and the picture tests from 48 to 59, with 107 pictures instead of 91 for each platform.

### Coverage

| Measure    | Result                 | Required                                                 |
| ---------- | ---------------------- | -------------------------------------------------------- |
| Statements | 99.1% (2,919 of 2,945) | 90% in packages, 85% in shared components, 80% elsewhere |
| Branches   | 97.3% (2,113 of 2,171) | Same                                                     |
| Functions  | 99.4% (968 of 974)     | Same                                                     |
| Lines      | 99.6% (2,519 of 2,528) | Same                                                     |

### Accessibility

- **Automatic:** axe finds no violation on any page, in both languages and themes, nor in the states of the checkout that only appear after an action: a refusal, the new way to pay, the instant transfer after it paid, the developer mode with its code and its state, the revealed prediction and the media player.
- **Large text:** Every step of the lesson passes with text twice the usual size on a phone and with wider spacing, in _Real life_. In _Developer_ mode, buttons with code still ran out of their box on a phone (P11). That was repaired afterwards with B-50, and the tests with large text now run in both modes.
- **Screen readers:** The parts of each row are separated by spaces as text. Each mark says _Asked to pay_, _ran_ or _Did not run_ in words, a cross beside money says _Not enough_, and every payment ends in one sentence of the caption.
- **Keyboard:** The checkout and the media player can be used without a pointer, in three browsers. The ways to pay are one group of radio buttons. Adding the instant transfer moves the focus to _Pay 18_, and adding the radio station moves it to the button that plays it.
- **Reduced movement:** The beats of a payment fade in the same order without sliding or shaking. Two reference frames check this.
- **High contrast:** A new reference picture takes the checkout after the instant transfer paid, in Firefox with replaced colors. Every state stays readable without color, and the tail of the speech bubble stays a triangle.
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) now contain a path through the checkout.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | Lesson 5.1 | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 162.2 KiB | 163.1 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 163.6 KiB | 164.4 KiB | Same |
| Everything on the start page, English | 257.4 KiB | 258.3 KiB | 1,024 KiB |
| Scripts that _Classes and objects_ adds, English | 57.6 KiB | 57.7 KiB | 150 KiB |
| Scripts that _Encapsulation_ adds, English | 30.3 KiB | 30.4 KiB | 150 KiB |
| Scripts that _Abstraction_ adds, English | 29.5 KiB | 29.5 KiB | 150 KiB |
| Scripts that _Inheritance_ adds, English | 33.5 KiB | 33.7 KiB | 150 KiB |
| Scripts that _Polymorphism_ adds, English | – | 34.4 KiB | 150 KiB |
| Lighthouse, four categories | Not measured for the bank, the coffee machines and the vehicles | Not measured for the bank, the coffee machines, the vehicles and the checkout | 95, 100, 95, 95 |

The column _Lesson 5.1_ was measured on `develop` the same day, with the state table of B-49. The checkout costs a little more script than the vehicles, 60 percent of what the car lesson costs. It needs no animation library. Opened directly by a link, it needs 285.3 KiB in English and 375.2 KiB in Arabic, more than the other lessons, because its first step shows the four statements that create the ways to pay, so the code font arrives at once. The start page grew by 0.9 KiB: it loads the outline of one more lesson, the router, the loader of lesson contents and the translations know one more, and inline code offers line breaks now. A first version cost 0.6 KiB more (P12). Every other lesson grew by up to 0.2 KiB, because the shared lesson page and the beats are a little larger. Lighthouse was not run: pnpm refused version 13.9.0 on December 21, 2026, and version 13.9.1 again at the start of this lesson, because of a trust downgrade in one of their dependencies, and we did not override that. These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

### Pictures

107 pictures for each platform. Of them, 16 are new: the checkout at 390, 768 and 1440 pixels, in Arabic and dark at two sizes, its state table in Arabic and dark at 320 pixels, in _Developer_ mode, the media player, the checkout in Firefox with replaced colors, five frames of the instant transfer while it pays, and two frames of it with reduced movement. Each was looked at on both platforms.

9 earlier pictures changed on each platform: five of the start page, three of the roadmap, and the picture of a page that is still loading, which shows the roadmap. They were compared with the committed ones and differ only where this lesson changed something shared: the start page says "Five lessons are open, 14 modules are planned" and links _Polymorphism_, the introduction of the roadmap names five lessons, and the roadmap has a button for the lesson of module 6, which makes it 50 pixels longer at every size. The other 82 are unchanged, byte for byte.

## Review of the code

The same AI reviewed the lesson and recorded [14 findings](phase-2-polymorphism-review.md).

| Severity | Found | Repaired | Open |
| -------- | ----- | -------- | ---- |
| Critical | 0     | 0        | 0    |
| High     | 0     | 0        | 0    |
| Medium   | 7     | 6        | 1    |
| Low      | 7     | 6        | 1    |

The medium ones are a prediction that threw away the payments of the learner, rows that left no room for their names with large text, backticks in quiz questions since lesson 4.1, words that ran together for screen readers, two mix-ups that said more than the languages do, and buttons with code in _Developer_ mode with large text, which stayed open and were repaired afterwards with B-50. This was a **self-review**. A review by another developer is pending.

## Reviews by people

All pending, as after [phase 1](phase-1-report.md#reviews-by-people). Lesson 6.1 is now part of the [academic review package](../curriculum/review-academic.md), with twelve questions, and of the [translation review](../curriculum/review-translation-ar.md). Its texts are drafts, and the app says so.

## Known limits

- No instructor, translator, accessibility tester or student has seen the lesson.
- There is no license, and the rules for `main` on GitHub are not set yet ([settings](../deployment/github.md#settings-after-the-first-push)).
- Lighthouse, movement and memory were not measured for the bank, the coffee machines, the vehicles and the checkout.
- The Figma file has no screen of the bank, the coffee machines, the vehicles or the checkout. The [reference pictures](../../tests/visual/baselines/darwin-arm64/payments-desktop.png) and storyboards stand in.
- In _Developer_ mode with large text, buttons with code ran out of their box on a phone, in lessons 3.1, 5.1 and 6.1 (P11), and lesson 5.1 kept an older helper for breaking code (P2). Both were repaired afterwards with B-50. Two statements wait for the reviewer: overloading and the advice.
- On a laptop with 1440 × 900 pixels, the vehicle family of lesson 5.1 is still taller than the column beside the text (B-46). The checkout fits there. Firefox breaks `km/h` after the slash in narrow cards (B-47). Three low findings of lesson 4.1 and six of lesson 3.1 are still open.
- Phase 2 has four of its lessons. Object relationships (B-15), the memory visualizer (B-16), navigation by modules in the left panel (B-19) and the rest of modules 3 to 6 (B-36, B-37, B-48, B-51) are still to come.
- The `package.json` files still say 0.1.0. Versions and the dates in the changelog are set when a version goes online.

## What remains

1. **Owner:** The rules for `main` and the other settings on GitHub ([list](../deployment/github.md#settings-after-the-first-push)).
2. **Owner:** Choose a license.
3. **Owner:** Reviewers for the five lessons, a test with a screen reader and a real phone, and the decision about the test with students.
4. **Owner:** A Figma seat that allows more calls, or the [steps by hand](../design/figma-handoff.md#still-to-do-by-hand).

## Recommended next phase

**First a repair, then phase 2 goes on** in the order that the owner decided on December 22, 2026. Buttons with code in _Developer_ mode (B-50) touch three lessons and every lesson that will come, so they come first, on a branch `fix/*`, with tests with large text in both modes. Then object relationships in the assembly laboratory (B-15), the memory visualizer (B-16), and the rest of phase 2, with B-19 and B-39 together because both change the pictures of every lesson. Object relationships can start from the checkout: a shop that has a checkout is a relationship between objects, not a kind of one. Start from the [outline](../animations/storyboards.md#outlines-of-the-planned-experiences) and from [what the fifth lesson taught](../curriculum/lesson-format.md#what-the-fifth-lesson-taught).
