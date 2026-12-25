# Review of phase 2: the lesson _Object relationships_

**This is a self-review by AI.** The same AI built the lesson and reviewed it from the points of view that the owner asked for: architecture, academic accuracy, accessibility, security and performance, and in addition frontend, rules and storage, tests, motion and translation. No architect, professor, accessibility specialist, security engineer, translator or other person has reviewed it. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 25, 2026. **Object:** Lesson 7.1 _Object relationships_ with the assembly laboratory and the library, and every change outside the lesson that it needed, after the [review of lesson 6.1](phase-2-polymorphism-review.md). The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with R, so that they do not mix with earlier findings.

**Result:** No known critical or high defect is left. The review found five medium defects and repaired all of them: a house that was drawn once more for its exit spilled over the team, the prediction described a state that the workbench did not show yet, the Arabic caption of a dissolved team did not agree with its players, the parity test could not see the rules of the team, and a sentence of the lesson said more about TypeScript than is true. One medium risk stayed open: the start page had less and less room for the lessons to come. It was repaired afterwards with B-52. Of nine low findings, seven are repaired and two stay open. One statement waits for a reviewer. Eight more low findings came up afterwards and are repaired ([found after the review](#found-after-the-review)).

## Principal software architect

The assembly laboratory is the fifth lesson built on the shared lesson page ([ADR 0016](../decisions/0016-lesson-architecture.md)). It needed no new decision. Its folder hands the page the same six parts as the other lessons, its rules are a package of their own without screen code ([ADR 0003](../decisions/0003-simulation-engine.md)), its pictures move with CSS that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)), and the code panel shows programs that are not run in the browser ([ADR 0011](../decisions/0011-no-code-execution.md)).

The shared statements of the code panel learned three things: a name that points to nothing yet (`empty`), a name that points to nothing again (`release`), and objects handed over by their names, also as one list, as in `Team([mia, sam, lea])`. Python writes `house = None`, and TypeScript declares the name once with `let house: House | null = null;` and assigns it afterwards, so a second house after a demolished one compiles too. The existing `forget` of the car lesson did not change. Each request has one statement, `assemblyStatement`, which both the code panel and the buttons of developer mode write, so they cannot drift apart.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R1 | Medium | The start page loads the outline of every open lesson, and it grew by 1.0 KiB of script with this lesson, to 164.3 of 170 KiB. At this pace, about five more lessons fit | `routes`, the outlines of the lessons | **Repaired afterwards,** on December 25, 2026, with B-52: the sessions take their outline from the catalog, so all outlines arrive in one file. The start page has 161.8 KiB of script in English and 163.2 in Arabic, 2.5 KiB less, and another outline adds less than 0.1 KiB instead of about 0.5. A lint rule refuses an outline imported by a lesson | `pnpm budget` |

## Senior frontend engineer

The stage draws the plot with the house and its rooms, and the team with its frame and the bench. Each step draws the stage anew, which starts its movement from the beginning, as in the other lessons. A whole that was just removed is drawn once more for its exit, hidden from screen readers, which hear the caption instead. Each whole has one button that builds it and removes it again, so the focus stays on the same button when the whole comes or goes.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R2 | Medium | The house that fades out lay over the plot with `position: absolute`, while the plot had already shrunk to its empty sign. It covered the heading of the team and cut off the bedroom. Seen in the first reference frames | `AssemblyStage.module.scss` | The leaving whole and the sign share one grid cell, so the place keeps the height of the house until the next step | The frames `demolish-*` on both platforms, looked at |
| R3 | Low | A closed library still drew its books inside its frame, as if it held them | `LibraryLab.tsx` | A closed library is empty and dashed, and the books stand beside it with _Still here_ | `library.png` |
| R4 | Low | The table wrote the rooms with capitals inside a list: _Kitchen, Living room, and Bedroom_ | `AssemblyState.tsx`, dictionaries | Lists use the names of the rooms in lower case | Looked at in both languages |
| R5 | Low | On a phone the state table lists every field for every object, so each player shows the rooms and the players of the team as _does not apply_. It is correct, because these are the fields of the code, but long | `AssemblyState.tsx` | **Open** as B-53 | – |

## Senior backend engineer

The rules are an engine of their own, `AssemblyEngine`, with frozen states and outcomes that name what went with a whole and what stayed. Every request that the page never offers is refused with a reason, such as building a second house or a player who leaves a team that does not exist. A guard checks requests from a saved session.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R6 | Medium | The parity test passed with a team whose `add` let a player join twice. Its runners asked `has` themselves before they called `add` and `remove`, so the rule of the class was never tested | `assembly-parity.test.ts`, `assembly_parity_runner.py` | The runners call `remove` and `add` whenever there is a team and compare the team before and after. Broken on purpose in Python and in TypeScript, the test failed both times | `pnpm test` |

## Security engineer

The lesson brings no new kind of input. Its buttons send fixed requests, a saved session passes the guard of the engine, and texts are rich text that cannot add elements. No script runs code of learners, and nothing is sent to a server. gitleaks and `pnpm audit` found nothing.

## QA automation engineer

The journey goes through all nine steps in English with and without movement and reloads at the end. A second test keeps the progress of the laboratory apart from the checkout. The keyboard test builds and removes with Enter and Space and checks that the focus stays on the button that changed its name. Automatic accessibility checks cover the states that only appear after an action. The tests over all lessons, of the pages at 320 pixels, with large text and with wider spacing in both modes, include the new lesson by themselves.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R7 | Low | A test that clicked _Sam leaves_ and asked for the focus failed in WebKit, because Safari does not focus a clicked button | `relationships.spec.ts` | The focus is checked with the keyboard, in `keyboard.spec.ts`, in three browsers | `pnpm test:e2e` |
| R8 | Low | A test looked for the kitchen by its text and found the house that was still fading out, which is hidden from screen readers | `relationships.spec.ts` | The test asks for the list of rooms by its role, as a screen reader does | `pnpm test:e2e` |

## Accessibility specialist

Every part of the picture is a named group, and every room and player a list item. The marks _Made by the house_, _In the team_, _Still here_, _Kept by the house_ and _Nothing reaches it_ are words, not colors, and the caption says what happened after every step. The fading whole is hidden from screen readers and is not drawn at all without movement. Automatic checks pass in light and dark, in every state that appears after an action. This is not a claim of conformance.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R9 | Medium | The prediction said _The house and the team stand again_, while the workbench showed the work of the learner, often without a house, until the button was pressed. A learner who reads the picture and the text together gets two different answers | `content/lessons/object-relationships/*.json` | The text says what the button will do: put up what is missing, let Sam leave, then dissolve the team | `relationships.spec.ts` checks the picture after the button |

## Performance engineer

The laboratory adds 27.2 KiB of script in English and 28.8 in Arabic after the start page, the least of the six lessons. Its pictures move with CSS and end by themselves in about a second, and no code of the lesson asks for animation frames or starts a timer. The start page grew by 1.0 KiB, see R1.

## Creative director

The question of the outline is visible in one moment: the house fades with its rooms, and the players stay on the bench with _Still here_. Every reference frame was looked at, on macOS and in the Linux container of CI.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R10 | Low | Storyboards 21 and 22 described a line from the sign of the plot to the house and a last frame at 0.9 s, when the empty sign only begins to appear | `storyboards.md`, `visual.spec.ts` | The storyboards describe what is drawn, and the last frame of the team is taken at 1.2 s | The frames `dissolve-*` |

## Computer science professor

Seven terms: association, aggregation, composition, dependency, generalization, realization and unreachable object. The definitions come from a reference for UML class diagrams by Microsoft, because the UML specification itself could not be read: omg.org answered every automated request with HTTP 403. The lesson therefore does not say that UML deletes the parts with their composite. In Python and TypeScript it shows the same moment through reachability, which the documentation of both languages describes.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R11 | Medium | Four sentences said that nothing is deleted in Python and TypeScript. TypeScript has a `delete` operator, which removes properties. What the sources support is that no object is destroyed on command | `content/lessons/object-relationships/*.json` | _The program destroys no object_, _no object is destroyed on command_ | Read again in both languages |
| R12 | Low | A refusal first planned for the experiment said that a room cannot exist without its house. Whether a composition forbids removing a part could not be checked | Draft of the storyboard | Not written. The lesson says that this class offers no method that hands a room out, which is a decision of the class | `assembly-parity.test.ts` reads the public names of `House` |

## Translation

The lesson has 349 texts in each language, and its pictures 73, counted as every string of the files, as for lesson 6.1. Every key exists in both languages. The Arabic texts are translations by AI and say so. The [translation review](../curriculum/review-translation-ar.md) has twelve new rows of terms and five more uncertain points.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R13 | Medium | The Arabic caption of a dissolved team put a masculine singular verb before a list that starts with Mia, and two players, Mia and Lea, need the feminine dual | `locales/ar/object-relationships.json`, `useAssemblyNarration.ts` | The message gets the gender of the group and uses the dual: «ميا وليا ما زالتا هنا»; marks and buttons choose by the player | All six forms formatted and read |
| R14 | Low | Generated lists of names write a comma before the last item in English, _Mia, Sam, and Lea_, while the lesson texts write _Mia, Sam and Lea_ | `formatList`, lesson texts | **Open** as B-54, because `formatList` is shared by every lesson | – |

## Found after the review

On December 25, 2026, while B-52 compared the documents with the lesson, five more findings came up that this review had missed. All are low, and all are repaired with B-56.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R15 | Low | No reference picture showed the kitchen that the house keeps, although its color and its mark are the whole change, and storyboard 23 asked for frames of it | `visual.spec.ts` | **Repaired afterwards:** a picture of the kept kitchen on both platforms | `pnpm test:visual`, the Linux container |
| R16 | Low | No picture showed the laboratory in the colors of the system, as the vehicles and the checkout have. The new picture showed that the plate that the browser paints behind text cut the circles around the letters of the players | `forced-colors.spec.ts`, `AssemblyStage.module.scss` | **Repaired afterwards:** the picture exists on both platforms, and in these colors the letter of a player gets a line that fits inside its circle. The colors of the page do not change | The new picture, zoomed in before and after |
| R17 | Low | Storyboards 20 to 23 described lines between the team and its players, leaving the team as `take` with a player, a dissolution that ends after 0.9 s and a refusal that ends after 0.6 s, none of which the laboratory has | `storyboards.md` | **Repaired afterwards:** the storyboards describe the badges, `leave` and `join` with their refusals, and the timings of the styles | Compared with `AssemblyStage.module.scss`, the engine and the frames |
| R18 | Low | The manual checklists had no path and no rows for the lesson, and the demo script had no part for it | `manual-checklists.md`, `demo-script.md` | **Repaired afterwards:** a path and rows for NVDA, zoom, reduced movement, high contrast, Arabic and reflow, and a part of three minutes in the demo script. The expected sentences are those that the tests read | Compared with `relationships.spec.ts` and `keyboard.spec.ts` |
| R19 | Low | Nine documents that list the lessons one by one still ended with lesson 6.1, such as the parity tests in the README and in the testing strategy, and the overview counted six engines instead of seven | README, architecture, testing, performance, progress | **Repaired afterwards.** Adding a lesson now names these places | `pnpm docs:check`, a search for _the checkout_ |

While lesson 8.1 was built on the same day, three more came up. All are low, and all are repaired with B-57 on `fix/relationships-stage-columns`.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| R20 | Low | The stage set its two columns inside its own container query, which never applies to its own container, so on every screen the plot and the team stood one above the other | `AssemblyStage.module.scss` | **Repaired afterwards:** the columns belong to `.layout` inside the stage, and `styles.test.ts` refuses such a rule in every module | `assembly-desktop.png` shows the plot beside the team |
| R21 | Low | The two parts of the transfer step had a library each, so a novel recycled in the first part still stood in the second. A button that was disabled after its press sent the focus to the page | `LibraryLab.tsx`, `library.ts` | **Repaired afterwards:** one store keeps the library for both parts, each part speaks only of its own button, and the buttons stay enabled and say so when their whole is gone already | `assemblyLesson.test.tsx`, `keyboard.spec.ts`, `library.png` |
| R22 | Low | Storyboard 24 named a button, _Recycle the book_, and two captions that the library does not have, and the beats of a movement that it does not play | `storyboards.md` | **Repaired afterwards:** the storyboard describes the novel and the atlas, the sentences of each part and the library as built | Compared with `LibraryLab.tsx`, the dictionaries and `library.png` |

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | No new decision. Three statement kinds and two optional fields in the shared statements, used by one lesson so far |
| Duplicate logic | The rules exist three times on purpose: in the engine, in Python and in TypeScript. The parity test keeps them equal, also for requests that the page never offers |
| Accessibility | Automatic checks pass, also with large text in both modes. The state table is long on a phone (B-53). This is not a claim of conformance |
| Academic accuracy | 12 statements, 8 of them with a source that was read, 3 checked by running code, 1 open for a reviewer |
| Speed | The smallest lesson after the start page. The start page had 5.7 KiB of room left, and 8.2 after B-52 |

## What this review cannot say

Whether students understand ownership better after the house and the team, and whether they can tell an aggregation from a composition in code that they did not write. Whether the picture of reachability helps before module 8 explains references. Whether a person who uses a screen reader can follow what went with the house and what stayed. Whether the Arabic reads naturally to a native speaker. These need the reviews by people and the test with students.
