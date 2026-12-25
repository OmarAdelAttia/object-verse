# Report of phase 2: the lesson _Encapsulation_

The first lesson of phase 2, lesson 3.1, built on December 21, 2026, after the [stabilization milestone](stabilization-report.md).

**In short:** Learners can now take apart a bank in nine steps. A cash box lets anybody write its balance, and a cash machine checks every request before it pays out, so the difference between open data and an object that keeps its own rules becomes visible. The lesson runs in English and Arabic, with the keyboard alone and without movement, and its classes in Python and TypeScript behave exactly like the animation. All automatic checks pass on macOS, and the pictures also on Linux. The first complete run found one high defect with large text on phones, which is repaired. Nothing was published or pushed, and no person has reviewed the lesson.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Begin phase 2 as the brief says | Begun with the first of the three steps that the roadmap recommends: encapsulation with the bank machine as the second lesson. The other modules of the phase have not started | [Roadmap](../../ROADMAP.md#phase-2-core-concepts--in-progress), [backlog](../product/backlog.md#phase-2-core-concepts) |
| 2 | The lesson _Encapsulation_ with an animated, interactive cash machine and bank | Done. Nine steps of about 20 minutes, a cash box and a cash machine that start alike, three checks that light in turn, a prepaid meter as a new example, eight terms, seven quiz questions and three interview questions | [Storyboards 7 to 9](../animations/storyboards.md#storyboards-of-version-02), [curriculum](../curriculum/curriculum.md#module-3-encapsulation), [analogy](../curriculum/analogies.md) |
| 3 | Keep what works: functions, design, accessibility, translations, tests | Kept. Every earlier test still runs and passes. Where the second lesson changed a page on purpose, the expectations changed with it: the header link, two open lessons on the start page and the roadmap, and the link at the end of the quiz | [Pictures](#pictures) |
| 4 | Update all lasting documents | Done: progress, roadmap, backlog, changelog, README, contributing guide, architecture, data models, sitemap, design system, Figma handoff, storyboards, curriculum, sources, review packages, testing, accessibility, performance, demonstration and the guide for assistants | [Index](../README.md) |
| 5 | Implement, test, verify and document | Done, see the results | [Results](#results) |
| 6 | Invent no review, feedback, result or measurement | Kept. Reviews by people are pending. What could not be measured, such as Lighthouse for the bank, is written down as not measured | [Known limits](#known-limits) |
| 7 | Publish or push nothing without permission | Kept. There is no repository, and nothing was uploaded | – |

## Decisions

No new decision record. The bank follows five that exist: rules in a package without screen code ([0003](../decisions/0003-simulation-engine.md)), frozen snapshots for time travel ([0004](../decisions/0004-timeline.md)), programs that are shown and not run ([0011](../decisions/0011-no-code-execution.md)), movement in CSS that the recorded step starts ([0015](../decisions/0015-animation.md)) and one page for all lessons ([0016](../decisions/0016-lesson-architecture.md)). Three choices inside the lesson shape what it teaches:

1. **Two objects that start alike.** Cash box and cash machine hold the same 100 and the same list. Every difference that a learner sees comes from encapsulation alone.
2. **An assignment is refused before any rule is asked.** The balance of the cash machine has a getter and no setter, so its lock lights and none of the three checks runs. The code panel says how each language refuses: Python while the program runs, TypeScript before it runs.
3. **The new example can be repaired.** Each of the four answers to "How would you repair the meter?" changes the meter, and the learner tries to break it again. Only removing _set credit_ holds.

## Files

Compared with the end of the stabilization milestone, without installed packages and generated files. There is no Git history, so the files were found by their time of change and compared with a copy of version 0.1.0:

| Kind | Files |
| --- | --- |
| Created | 54. The lesson folder (20), its rules (4) and tests (6), its content (4), its programs in two languages (15), the type check of all examples (1), its dictionaries (2) and this report with its review (2) |
| Reference pictures | 12 new ones for each platform. 24 earlier ones changed on each platform, see [pictures](#pictures) |
| Changed | 54: 28 documents, 11 test files, 9 source files, the 3 files of the curriculum, 2 dictionaries and `package.json` |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/encapsulation
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)).

## Results

Complete run on December 21, 2026, on one Mac with an Apple processor, macOS, Node 24.18. The pictures for Linux were compared in the pinned container of CI, in a Linux machine on the same Mac.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Links, anchors and code quotations in documents | `pnpm docs:check` | Passed, 65 documents |
| Code rules, style rules | `pnpm lint`, `pnpm lint:styles` | No error, no warning |
| Types | `pnpm typecheck` | No error in the five workspace projects, the root and the example programs |
| Unit and component tests | `pnpm test:coverage` | 469 of 469 passed, 26 files |
| Translations | `pnpm i18n:report` | English and Arabic 304 of 304, both lessons |
| Journeys in Chromium, Firefox, WebKit | `pnpm test:e2e` | 127 passed, 20 skipped on purpose |
| Budgets | `pnpm budget` | 5 of 5 passed |
| Pictures on macOS | `pnpm test:visual` | 26 of 26 passed, 54 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux` | 26 of 26 passed, 54 pictures |
| Known vulnerabilities | `pnpm audit` | None found |
| Deprecated packages | `pnpm audit deprecations` | None found |

The 20 skipped tests are the automatic accessibility rules in Firefox and WebKit. They give the same answer in every browser, so they run only in Chromium.

**The first complete run failed.** "The page adapts to text twice the usual size on a phone" found the bank cut off, three browsers times two languages (finding E10 of the [review](phase-2-encapsulation-review.md)). After the repair, the second complete run passed. The documents were checked again after this report was written.

Since the stabilization milestone, the unit and component tests grew from 321 to 469, the journeys from 113 to 127, and the pictures from 42 to 54 for each platform.

### Coverage

| Measure    | Result                 | Required                                                 |
| ---------- | ---------------------- | -------------------------------------------------------- |
| Statements | 98.9% (1,950 of 1,972) | 90% in packages, 85% in shared components, 80% elsewhere |
| Branches   | 96.1% (1,123 of 1,169) | Same                                                     |
| Functions  | 99.1% (688 of 694)     | Same                                                     |
| Lines      | 99.6% (1,682 of 1,689) | Same                                                     |

### Accessibility

- **Automatic:** axe finds no violation on any page, in both languages and themes, nor in the states of the bank that only appear after an action: a written balance, a refusal, a failed check, a cash box below zero, an amount that cannot be read, _Developer_ mode, the meters and the quiz result.
- **Large text:** At first the bank cut off parts of the cash machine with text twice the usual size on a phone. Now the two objects stand one above the other, and nothing is cut off on any page of the bank, in English and Arabic.
- **Keyboard:** The whole first lesson can be finished without a pointer, and the bank can be used without one, in three browsers.
- **High contrast:** Looked at with real system colors in Firefox. Lamps, slip, notes and meter stay distinct without color.
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) now contain a path through the bank.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | Stabilization | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 158.8 KiB | 160.2 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 160.1 KiB | 161.6 KiB | Same |
| Everything on the start page, English | 253.5 KiB | 255.3 KiB | 1,024 KiB |
| Scripts that _Classes and objects_ adds, English | 56.9 KiB | 57.6 KiB | 150 KiB |
| Scripts that _Encapsulation_ adds, English | – | 29.8 KiB | 150 KiB |
| Lighthouse, four categories | 100 in each of 11 runs | Not measured for the bank | 95, 100, 95, 95 |

The bank costs about half as much script as the car lesson, because its pictures move with CSS and need no animation library. Opened directly by a link, it needs 277.6 KiB in English and 367.2 KiB in Arabic. pnpm refused to install Lighthouse 13.9.0 because of a trust downgrade in one of its dependencies, and we did not override that. These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

### Pictures

54 pictures for each platform. Of them, 12 are new: the bank at 390, 768 and 1440 pixels, in Arabic and dark at two sizes, in _Developer_ mode, the meter, and five frames of the cash machine while it refuses a request. Each was looked at on both platforms.

24 earlier pictures changed on each platform. They were compared with the earlier ones, band by band, and differ only where this phase changed something shared: the header link now says "Learn", the start page and the roadmap show two open lessons, and the last step of the quiz leads to the next lesson. The picture of the settings differs in five pixels at its edge, which cannot be seen. The other 18 are unchanged, byte for byte.

## Review of the code

The same AI reviewed the lesson and recorded [14 findings](phase-2-encapsulation-review.md).

| Severity | Found | Repaired | Open |
| -------- | ----- | -------- | ---- |
| Critical | 0     | 0        | 0    |
| High     | 1     | 1        | 0    |
| Medium   | 5     | 5        | 0    |
| Low      | 8     | 2        | 6    |

The high one is the layout with large text on phones. The open ones are small and each has its reason. This was a **self-review**. A review by another developer is pending.

## Reviews by people

All pending, as after [phase 1](phase-1-report.md#reviews-by-people). Lesson 3.1 is now part of the [academic review package](../curriculum/review-academic.md), with ten questions, and of the [translation review](../curriculum/review-translation-ar.md). Its texts are drafts, and the app says so.

## Known limits

- No instructor, translator, accessibility tester or student has seen the lesson.
- CI has never run on GitHub, because there is no repository yet. There is no license.
- Lighthouse, movement and memory were not measured for the bank.
- The Figma file has no screen of the bank. The [reference pictures](../../tests/visual/baselines/darwin-arm64/bank-desktop.png) and storyboards stand in.
- Six low findings were open, among them a code line in the caption that could break inside a number with large text (E6). That one was repaired afterwards with B-35.
- Phase 2 has one of its lessons. Navigation by modules in the left panel (B-19) and the lessons 3.2 to 3.4 (B-36) are still to come.
- The `package.json` files still say 0.1.0. Versions and the dates in the changelog are set when a version goes online.

## What remains

1. **Owner:** Choose a license, create the repository and push for the first time ([guide](../deployment/github.md)).
2. **Owner:** Reviewers for both lessons, a test with a screen reader and a real phone, and the decision about the test with students.
3. **Owner:** A Figma seat that allows more calls, or the [steps by hand](../design/figma-handoff.md#still-to-do-by-hand).

## Recommended next phase

**Phase 2 goes on.** First the left panel with modules and lessons (B-19), because two lessons already need it. Then abstraction with the coffee machine (B-12), starting from its [outline](../animations/storyboards.md#outlines-of-the-planned-experiences) and with [what the second lesson taught](../curriculum/lesson-format.md#what-the-second-lesson-taught). Translations, themes and pages follow when the texts no longer change, as the [roadmap](../../ROADMAP.md#phase-2-core-concepts--in-progress) recommends.
