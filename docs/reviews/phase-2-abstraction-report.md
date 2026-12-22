# Report of phase 2: the lesson _Abstraction_

The second lesson of phase 2, lesson 4.1, begun on December 21 and finished on December 22, 2026, after the [lesson _Encapsulation_](phase-2-encapsulation-report.md) and the first commit.

**In short:** Learners can now take apart two coffee machines in nine steps. A bean machine and a capsule machine offer the same button, _Brew_, and work differently inside, so the difference between what an object promises and how it keeps the promise becomes visible. A program that calls a step of the inside breaks as soon as the machine changes. A light switch with three bulbs is the new example, and one of the bulbs breaks the promise of the switch. The lesson runs in English and Arabic, with the keyboard alone and without movement, and its classes in Python and TypeScript behave exactly like the animation. All automatic checks pass on macOS, and the pictures also on Linux. The checks found one high defect with large text on phones, and the review found a defect of the bank with reduced movement. Both are repaired. The project is now a Git repository on GitHub with a corrected history, and the lesson comes to it on a branch of its own, `feature/abstraction-lesson`, which CI checks before it is merged. No person has reviewed it.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Make the folder a local Git repository with a first commit in the style of Conventional Commits, `main` as the default branch, and `develop` for further work | Done on December 21, 2026. A repository existed already: the owner had pushed two commits named "first commit" to GitHub, and the lines that GitHub suggests had appended a heading to the README. As the owner chose, one commit with the requested message replaced them locally. On December 22, with the owner's permission, its author became the owner's no-reply address of GitHub, with its date unchanged, a tag kept the two old commits on GitHub, and `git push --force-with-lease` replaced `main` with it: `dbb5a3f`, 504 files. The work goes on in `develop` | [GitHub guide](../deployment/github.md#the-first-commit) |
| 2 | Check the ignore rules, secrets, hooks and all checks before the commit | Done. The ignore rules keep out installed packages, builds, coverage, reports, Python environments, caches and temporary files. gitleaks found no secret. The hooks refused a message without a type and a staged `debugger`, and they let the commit pass. Source, documents, lockfile, tests and the 108 reference pictures are in it | [What goes into the repository](../deployment/github.md#what-goes-into-the-repository) |
| 3 | Push nothing, and create no remote | Kept until the owner allowed pushes on December 22, 2026. No remote was created: the repository of the owner is the remote `origin` | [Creating the repository](../deployment/github.md#creating-the-repository) |
| 4 | Continue phase 2 with abstraction and an interactive coffee machine | Done as lesson 4.1: nine steps of about 20 minutes, two coffee machines with the same buttons whose housings can be made transparent, a program that calls a hidden step, a light switch with three bulbs as a new example, seven terms, seven quiz questions and three interview questions | [Storyboards 10 to 12](../animations/storyboards.md#storyboards-of-version-03), [curriculum](../curriculum/curriculum.md#module-4-abstraction), [analogy](../curriculum/analogies.md#fundamentals) |
| 5 | Keep the standards of engineering, teaching, animation, accessibility and tests | Kept. Every earlier test still runs and passes. Where the third lesson changed a page on purpose, the expectations changed with it: the start page and the roadmap name three open lessons | [Pictures](#pictures) |
| 6 | Keep the Lighthouse problem documented, and bypass no rule of the supply chain | Kept. Lighthouse was not tried again, no rule was changed and no package was added. The results say what was not measured | [Lighthouse](../performance/budgets-and-results.md#lighthouse) |
| 7 | Implement, test, verify and document | Done, see the results | [Results](#results) |
| 8 | Invent no review, feedback, result or measurement | Kept. Reviews by people are pending | [Known limits](#known-limits) |

## Decisions

No new decision record. The coffee machines follow five that exist: rules in a package without screen code ([0003](../decisions/0003-simulation-engine.md)), frozen snapshots for time travel ([0004](../decisions/0004-timeline.md)), programs that are shown and not run ([0011](../decisions/0011-no-code-execution.md)), movement in CSS that the recorded step starts ([0015](../decisions/0015-animation.md)) and one page for all lessons ([0016](../decisions/0016-lesson-architecture.md)). Four choices inside the lesson shape what it teaches:

1. **Two machines with the same buttons.** The bean machine grinds, heats and pumps. The capsule machine pierces, heats and pumps. Both are used through _Brew_ and _Fill_, so a program that only presses _Brew_ works with both, and learners see what a client needs to know and what it does not.
2. **A hidden step is refused before anything runs.** _By hand_ calls grind, heat and pump from outside. The bean machine allows it. The capsule machine has no step called grind, so the program stops at its first line and nothing changes. The code panel says how each language refuses: Python with `AttributeError` when the line runs, TypeScript with error TS2339 before the program runs. The parity test asks both languages, so the comment says what really happens.
3. **The same names are not yet the same promise.** The light switch works with a filament bulb and an LED. The smart bulb has the same method, but it lights only every second time it is switched on. A contract also says what a method does, not only what it is called.
4. **Looking inside changes nothing.** _See inside_ makes both housings transparent. It is a choice of the view, like the language of the code, so the timeline does not record it and it completes no task.

## Files

What the commit of the lesson contains, counted by `git status` before it, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 52. The lesson folder (18), its rules (4) and tests (7), its content (4), its programs in two languages (15), its dictionaries (2), and this report with its review (2) |
| Reference pictures | 16 new ones for each platform. 9 earlier ones changed on each platform, see [pictures](#pictures) |
| Changed | 50: 27 documents, 9 test files, 9 source files, the 3 files of the curriculum and 2 dictionaries |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/abstraction
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)).

## Results

Complete run on December 22, 2026, on one Mac with an Apple processor, macOS, Node 24.18. The pictures for Linux were compared in the pinned container of CI, in a Linux machine on the same Mac.

**After the commit,** on the same day: CI passed all six jobs on GitHub for the commit of the lesson, `dbaaf6e`, on `feature/abstraction-lesson`, on `develop` and on `main`, including the comparison of the 70 Linux pictures on GitHub's arm64 runner. A fresh clone of `main` from GitHub then passed `pnpm install --frozen-lockfile`, `pnpm verify`, `pnpm test:visual` and `pnpm audit` on the Mac, with the numbers below.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Links, anchors and code quotations in documents | `pnpm docs:check` | Passed, 67 documents |
| Code rules, style rules | `pnpm lint`, `pnpm lint:styles` | No error, no warning |
| Types | `pnpm typecheck` | No error in the five workspace projects, the root and the example programs |
| Unit and component tests | `pnpm test:coverage` | 588 of 588 passed, 30 files |
| Translations | `pnpm i18n:report` | English and Arabic 347 of 347, all three lessons |
| Journeys in Chromium, Firefox, WebKit | `pnpm test:e2e` | 141 passed, 24 skipped on purpose |
| Budgets | `pnpm budget` | 7 of 7 passed |
| Pictures on macOS | `pnpm test:visual` | 36 of 36 passed, 70 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux` | 36 of 36 passed, 70 pictures |
| Known vulnerabilities | `pnpm audit` | None found |
| Deprecated packages | `pnpm audit deprecations` | None found |

The 24 skipped tests are the automatic accessibility rules in Firefox and WebKit. They give the same answer in every browser, so they run only in Chromium.

**The first two complete runs failed, because of the tests and not of the app.** The first stopped at the formatting check: Prettier had not formatted two new files of the engine. The second found a test of the roadmap that still expected 17 planned modules and two open lessons. After the formatting and the new expectation, the third run passed. While the lesson was built, the browser tests found the high defect with large text on phones (finding A3 of the [review](phase-2-abstraction-review.md)), which is repaired. One run had a failure that was not a defect: axe stopped with `net::ERR_NETWORK_IO_SUSPENDED` while the computer was suspended, and the test passed when it was repeated. The documents were checked again after this report was written.

Since lesson 3.1, the unit and component tests grew from 469 to 588, the journeys from 127 to 141, and the pictures from 54 to 70 for each platform.

### Coverage

| Measure    | Result                 | Required                                                 |
| ---------- | ---------------------- | -------------------------------------------------------- |
| Statements | 99.0% (2,171 of 2,193) | 90% in packages, 85% in shared components, 80% elsewhere |
| Branches   | 96.6% (1,324 of 1,371) | Same                                                     |
| Functions  | 99.2% (764 of 770)     | Same                                                     |
| Lines      | 99.6% (1,873 of 1,880) | Same                                                     |

### Accessibility

- **Automatic:** axe finds no violation on any page, in both languages and themes, nor in the states of the coffee machines that only appear after an action: the transparent housings, a program that calls the steps of the bean machine, a missing step of the capsule machine, an empty tank, a filled tank, _Developer_ mode and the bulbs of the light switch.
- **Large text:** At first, with text twice the usual size on a phone, two headings and a copy button ran out of their space. Now a heading breaks a word that does not fit, and the bar above code wraps. This helps every lesson, and nothing is cut off on any page of the three lessons, in English and Arabic.
- **Keyboard:** The whole first lesson can be finished without a pointer, and the bank, the coffee machines and the light switch can be used without one, in three browsers.
- **Reduced movement:** Each lamp of the coffee machines stays empty until its turn and then appears without movement. The cash machine of lesson 3.1 showed its results too early and does the same now.
- **High contrast:** Looked at with real system colors in Firefox, light and dark. Lamps, keys, gauges and bulbs stay distinct without color, and a lit bulb is filled with the system color `Highlight`.
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) now contain a path through the coffee machines.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | Lesson 3.1 | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 160.2 KiB | 161.0 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 161.6 KiB | 162.3 KiB | Same |
| Everything on the start page, English | 255.3 KiB | 256.0 KiB | 1,024 KiB |
| Scripts that _Classes and objects_ adds, English | 57.6 KiB | 57.6 KiB | 150 KiB |
| Scripts that _Encapsulation_ adds, English | 29.8 KiB | 30.3 KiB | 150 KiB |
| Scripts that _Abstraction_ adds, English | – | 29.2 KiB | 150 KiB |
| Lighthouse, four categories | Not measured for the bank | Not measured for the bank and the coffee machines | 95, 100, 95, 95 |

The coffee machines cost about half as much script as the car lesson, because their pictures move with CSS and need no animation library. Opened directly by a link, they need 277.5 KiB in English and 367.2 KiB in Arabic. The bank grew by 0.5 KiB, because three icons that it shares with the coffee machines now come in a small file of their own. Lighthouse was not run: on December 21, 2026, pnpm refused to install version 13.9.0 because of a trust downgrade in one of its dependencies, and we neither overrode that nor tried again. These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

### Pictures

70 pictures for each platform. Of them, 16 are new: the coffee machines at 390, 768 and 1440 pixels, in Arabic and dark at two sizes, in _Developer_ mode, the light switch, five frames of the bean machine while it brews, and two frames each of the bean machine and of the cash machine with reduced movement. Each was looked at on both platforms.

9 earlier pictures changed on each platform: five of the start page, three of the roadmap, and the picture of a page that is still loading, which shows the roadmap. They were compared with the committed ones and differ only where this lesson changed something shared: the start page says "Three lessons are open, 16 modules are planned" and links _Abstraction_, the introduction of the roadmap names three lessons, and the roadmap has a button for the third lesson, which makes it 50 pixels longer. The other 45 are unchanged, byte for byte.

## Review of the code

The same AI reviewed the lesson and recorded [seven findings](phase-2-abstraction-review.md).

| Severity | Found | Repaired | Open |
| -------- | ----- | -------- | ---- |
| Critical | 0     | 0        | 0    |
| High     | 1     | 1        | 0    |
| Medium   | 1     | 1        | 0    |
| Low      | 5     | 2        | 3    |

The high one is the layout with large text on phones. The medium one is a lamp that showed its result before its turn with reduced movement, in the coffee machines and in the cash machine of lesson 3.1. The open ones are small and each has its reason. This was a **self-review**. A review by another developer is pending.

## Reviews by people

All pending, as after [phase 1](phase-1-report.md#reviews-by-people). Lesson 4.1 is now part of the [academic review package](../curriculum/review-academic.md), with eleven questions, and of the [translation review](../curriculum/review-translation-ar.md). Its texts are drafts, and the app says so.

## Known limits

- No instructor, translator, accessibility tester or student has seen the lesson.
- There is no license, and the rules for `main` on GitHub are not set yet ([settings](../deployment/github.md#settings-after-the-first-push)).
- Lighthouse, movement and memory were not measured for the bank and the coffee machines.
- The Figma file has no screen of the bank or the coffee machines. The [reference pictures](../../tests/visual/baselines/darwin-arm64/coffee-desktop.png) and storyboards stand in.
- Three low findings are open: the buttons below the caption move after _By hand_ (A1, B-39), the keys of the bean machine look as if they could be pressed (A6, B-38), and quiz question 4 waits for the reviewer (A7). Six low findings of lesson 3.1 are still open.
- Headings that break with large text were checked only in the browsers of Playwright, and high contrast was not checked on Windows.
- Phase 2 has two of its lessons. Navigation by modules in the left panel (B-19), the lessons 3.2 to 3.4 (B-36) and the lessons 4.2 to 4.4 (B-37) are still to come.
- The `package.json` files still say 0.1.0. Versions and the dates in the changelog are set when a version goes online.

## What remains

1. **Owner:** The rules for `main` and the other settings on GitHub ([list](../deployment/github.md#settings-after-the-first-push)).
2. **Owner:** Choose a license.
3. **Owner:** Reviewers for the three lessons, a test with a screen reader and a real phone, and the decision about the test with students.
4. **Owner:** A Figma seat that allows more calls, or the [steps by hand](../design/figma-handoff.md#still-to-do-by-hand).

## Recommended next phase

**Phase 2 goes on.** First the left panel with modules and lessons (B-19), because three lessons need it now. It changes the reference pictures of every lesson, so the buttons that stay in place below the caption (B-39) fit into the same step. Then inheritance with the vehicle family (B-13), which the abstract classes of lesson 4.3 need (B-37), starting from its [outline](../animations/storyboards.md#outlines-of-the-planned-experiences) and with [what the third lesson taught](../curriculum/lesson-format.md#what-the-third-lesson-taught). Translations, themes and pages follow when the texts no longer change, as the [roadmap](../../ROADMAP.md#phase-2-core-concepts--in-progress) recommends.

**The owner decided on December 22, 2026** to continue with inheritance, polymorphism, object relationships and memory, in this order, and then with the rest of phase 2.
