# Review of phase 2: the lesson _Encapsulation_

**This is a self-review by AI.** The same AI built the lesson and reviewed it from the points of view that the owner asked for: architecture, academic accuracy, accessibility, security and performance, and in addition frontend, rules and storage, tests, motion and translation. No architect, professor, accessibility specialist, security engineer, translator or other person has reviewed it. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 21, 2026. **Object:** Lesson 3.1 _Encapsulation_ with the bank, and every change outside the lesson that it needed, after the [stabilization milestone](stabilization-review.md). The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with E, so that they do not mix with earlier findings.

**Result:** No known critical or high defect is left. The automatic checks found one high defect, which is repaired: with large text on a phone, the bank cut off its checks and its amount field. Six low points stayed open, each with its reason. One of them, E6, was repaired afterwards with B-35.

## Principal software architect

The bank is the first lesson built on the shared lesson page without being the lesson that the page was cut from ([ADR 0016](../decisions/0016-lesson-architecture.md)). It needed no new decision. Its folder hands the page the same six parts as the car lesson, and its rules are a package of their own without screen code, like the cars ([ADR 0003](../decisions/0003-simulation-engine.md)). Account and cash box keep frozen snapshots, so time travel works as for the cars ([ADR 0004](../decisions/0004-timeline.md)). Its pictures move with CSS keyframes that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)), and the code panel shows programs that are not run in the browser ([ADR 0011](../decisions/0011-no-code-execution.md)).

Besides the three shared places that every new lesson touches (its module in the curriculum, the types of the dictionaries and the reset in the test setup) and the tests over all lessons, the bank needed two additions to shared code: a statement `assign`, with a mark for a field without a setter that each language adapter writes in its own way, and a caption that shows several statements of one step, such as the two constructors at the start. The links between lessons (E1, E2) changed the page and the header. A lint rule still keeps lessons apart, and no lesson imports another one.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| E1 | Medium | At the end of the first lesson, the only way on was the roadmap, and no lesson led back to the one before (backlog B-19) | `services/content.ts`, `features/learning/LessonPage.tsx` | `loadLesson` hands over the lessons before and after, in the order of `modules.json`. The first step links back, the last step forward | `lesson.test.tsx`, "leads from the last step to the next lesson, and from its first step back". Broken twice on purpose, with a wrong neighbor and with a wrong position. It failed both times |
| E2 | Low | The link in the header said "First lesson" and could not lead to a second one (the last open part of B-01) | `app/AppShell.tsx`, `ui.json` | "Learn" opens the lesson that was open last, or the first one for a new visitor | `shell.test.tsx`, "opens the step where the learner stopped". `bank.spec.ts`, "the progress of one lesson leaves the other lesson as it was" |
| E3 | Low | The start page and the roadmap name the open lessons in two fixed sentences. A test checks only the number of modules in them, so a lesson in a module that is open already, such as 3.2, would leave them wrong without a failing test | `locales/*/ui.json` | Step 8 of [adding a lesson](../curriculum/lesson-format.md#adding-a-lesson) names both sentences | **Open.** A sentence made from the catalog would be safer. It is worth doing when the next lesson changes them anyway |

## Senior frontend engineer

The bank draws its pictures with HTML, CSS and icons, without image files and without an animation library. Each request is a slip that the step starts. The machine checks it in three steps, and its screen, its notes and the cash box show the result. All of it is keyed to the index of the step, so time travel shows every request again from the start.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| E4 | Medium | The label "Inside the cash machine" needed two lines on a phone of 390 pixels and then overlapped the content of its frame | `CashMachine.tsx`, `CashMachine.module.scss` | A `fieldset` with a `legend`. The border runs through the label, whatever its height | Reference pictures `bank-phone` and `bank-ar-dark-phone` on both platforms, each one looked at |
| E5 | Medium | In English, the list of changes held invisible direction marks between the numbers, so the search of the browser did not find "100, -30" | `BankState.tsx` | The marks only in right-to-left languages, where they keep "-30" in one piece and in reading order | `bankLesson.test.tsx`, "pays out after every check passed, and the list grows with the balance", in English, and "uses Western digits and keeps a list of changes in reading order", in Arabic. Broken once on purpose, with the marks in English. It failed |
| E6 | Low | With text twice the usual size on a phone, the code line of the caption can break inside a number, as `withdraw(6` and `00)`. The slip and the code panel show the whole number | `features/learning/workbench/CaptionBar.tsx` | **Repaired afterwards,** on December 25, 2026, with B-35: the code line breaks at a dot or after an opening parenthesis, `account` above `.withdraw(600)`, and a short argument stays with its call | – |
| E7 | Low | At 1440 × 900 pixels, the state table of the bank begins below the visible part of the workbench, which scrolls in its own column. The picture above it shows the same balances, lists and rules | `features/learning/LessonPage.module.scss` | **Open** on purpose. Picture, caption and controls change with every request, so they come first | – |

## Senior backend engineer

There is no server. This part covers the rules and the stored data. The account is rebuilt from its snapshot with `BankAccount.restore`, which refuses a snapshot that breaks a rule, and changes only through `deposit` and `withdraw`. The cash box is a plain snapshot that the engine changes without asking any rule, which is the point of the lesson. Saved commands are checked by `isBankCommand` before they are replayed: a known operation and object, and a whole number no larger than 1,000,000 either way. The format of the progress needed no new version, because each lesson stores its own entry ([data models](../architecture/data-models.md#saved-on-the-device)). Two tabs of the bank merge their progress like those of the cars.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| E8 | Low | A withdrawal of 0 from the cash box was recorded as −0, which a number format shows as "-0" | `packages/simulation-engine/src/bank.ts` | `0 - amount` instead of `-amount` | `bank.test.ts` of the engine, "records a withdrawal of nothing as 0, because a number format shows −0 with a sign". Broken once on purpose. It failed |

## Security engineer

No finding. Checked:

| Topic | Result |
| --- | --- |
| Known vulnerabilities | None, `pnpm audit` on December 21, 2026 |
| Deprecated packages | None, `pnpm audit deprecations` |
| New packages | None. The lockfile did not change in this phase |
| New code of the lesson | No inline style, no HTML from a string, no `eval`, no access to storage or to the network. Only the shared session stores progress |
| Input of learners | `parseAmount` accepts a whole number of up to seven digits and nothing else. Arabic-Indic digits, separators and direction marks are read, everything else is refused with a message |
| Saved data | Checked field by field before it is replayed, see above |
| Security policy | Unchanged. Every journey of the bank runs under it and fails on a violation |
| A tool that was refused | pnpm refused Lighthouse 13.9.0, because its dependency `chromium-bidi` 157.0.8090-0 has weaker proof of origin than the version before. The rule `trustPolicy: no-downgrade` did what it is for ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)), and we did not override it. The package is not part of the app |

## QA automation engineer

The bank brought tests on every level: the rules of the engine with all boundaries, the formats and pictures, the lesson in a simulated browser, a parity test that gives the same requests to the classes in Python and TypeScript and to the engine, a journey in three browsers with full and without movement, a way with the keyboard alone, axe in states that only appear after an action, reference pictures, five frames of the cash machine and the budgets. The parity test also checks the sentence of the code panel about writing a balance: Python raises `AttributeError` while the program runs, and the TypeScript compiler refuses the line before. The tests of the repairs below were seen to fail once: by breaking the code on purpose, or, for E10, in the run that found the defect.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| E9 | Low | The reference picture in _Developer_ mode needs a window of 1360 × 1700 pixels, so that the whole workbench fits. Few screens have that shape. The picture checks the drawing, not the layout | `tests/visual/visual.spec.ts` | **Open** on purpose. The layouts are checked by the pictures at 390, 768 and 1440 pixels | – |

## Accessibility specialist

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| E10 | High | With text twice the usual size on a phone of 390 pixels, the bank cut off the lamps of its checks, the lock and the amount field, on every page with the workbench, in three browsers and both languages. People who need large text lost the checks of the cash machine and part of the field. Found by `pnpm verify`: "the page adapts to text twice the usual size on a phone" failed six times | `BankStage.module.scss`, `BankControls.module.scss` | The two objects stand side by side only while each has 9 rem. With large text they stand one above the other. The amount field moves below its label | The same test, 18 of 18 in three browsers. A script that names every element that is cut off found none on the 18 pages of the bank, in English and Arabic. The stacked layouts were looked at in both languages |
| E11 | Medium | After a button of the meter, the rule changed on the screen, but a screen reader heard nothing, because the focus stays on the button | `MeterLab.tsx` | The rule is a status message | `bankLesson.test.tsx`, "breaks its rule with set credit, and keeps it once set credit is gone". Without the status role, the test fails |

Checked without a finding:

- **High contrast:** In Firefox with real system colors, the lamps, the slip, the notes and the meter can be told apart without color. Chromium's emulation, which answers the media query without a real high-contrast theme, showed the pressed quick amount as a white box. With real system colors it is drawn correctly, so that is not a defect.
- **Movement:** With animation off, the checks, the result and the slip appear at once. The journey runs with full movement and without.
- **Keyboard:** The bank can be used with the keyboard alone, in three browsers. The focus stays on the button that was pressed, and the result appears in a status message. An amount that cannot be read sends the focus back to the field, which says why.
- **Automatic:** axe finds no violation in the bank, in light and dark, also after a refusal and with a broken rule.
- **Color:** A check shows a tick, a cross or a dash, and a broken rule has a symbol and a sentence.

No person has used the bank with a screen reader. The [checklists](../accessibility/manual-checklists.md) now include it. WCAG 2.2 AA is the target. We do not claim to conform to it.

## Performance engineer

No finding. The bank adds 29.8 KiB of script in English and 31.7 in Arabic after the start page, about half of what the car lesson adds, because it needs no animation library. Its own file has 8.6 KiB. The start page grew by 1.4 KiB to 160.2 KiB, 9.8 KiB below our own limit. Opened directly by a link, the bank needs 277.6 KiB in English, a little more than the car lesson, because its amounts use the code font from the first step. Lighthouse was not run, see the security table. No code of the bank asks for animation frames, so it adds no frame loop. These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

## Creative director

The storyboards [7 to 9](../animations/storyboards.md#storyboards-of-version-02) describe the movement. A request ends after at most 1.85 seconds. Each check lights in turn, and a failed check shakes. Nothing moves without a request, so the bank needs no button that stops movement.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| E12 | Medium | A check that was not asked showed its dash from the first moment of a request, before its turn, and changed its size when the turn came. The machine seemed to know the result before it checked | `CashMachine.module.scss` | A check that is not asked looks like any other empty lamp until its turn has passed | Five frames at 300, 700, 1100, 1500 and 2000 ms, on both platforms, each one looked at |

## Computer science professor

**An AI cannot replace this review.** The lesson makes 18 statements. Each one names its source in [claims and sources](../curriculum/claims-and-sources.md#lesson-31-encapsulation). The AI opened and read the 11 sources on December 21, 2026. The statement that a constructor cannot refuse by returning `false` was tried: Python raises a `TypeError`, TypeScript 6.0.3 reports an error as soon as the class has a field, and JavaScript ignores the value. Simplifications are named in the lesson: a real cash machine is a window to an account that a bank keeps elsewhere, and the rules leave out overdraft, fees and daily limits.

Three statements are judgments that a reviewer should check: that getters and setters without rules protect nothing (row 3), how strictly an invariant has to hold (row 7), and the advice when encapsulation is worth it (row 18).

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| E13 | Low | Quiz question 5 says that other code never used the private names. Python does not enforce private names, so a student can object | `content/lessons/encapsulation/*.json` | **Open** for the reviewer, question 7 of the [review package](../curriculum/review-academic.md) | – |
| E14 | Low | The task "Write 1000 into the cash box" is done by any amount that is written | `features/lessons/encapsulation/session.ts` | **Open** on purpose. The task is about writing directly, and 1000 is only a suggestion | – |

## Translation

The lesson has 356 texts in each language, and its pictures 67. Every key exists in both languages. In the interface, two texts are new, the links to the lesson before and after, and three changed: the header link, the title of the start page and the introduction of the roadmap. The Arabic texts are translations by AI and say so. The [translation review](../curriculum/review-translation-ar.md) lists the new terms and three points where the translation is unsure. Amounts use Western digits and separators in both languages, and learners may type Arabic-Indic digits.

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | The first lesson built on the shared page. Two small additions to shared code, no new decision |
| Readability | 136 source files, the largest has 247 lines |
| Type safety | No `any` and no `!` in the source. 14 type assertions, 9 of them where JSON, saved data, a list of files or the browser hands something over |
| Unnecessary abstraction | None found. The bank uses the six parts of the page and nothing else |
| Duplicate logic | The rules of the bank exist three times on purpose: in the engine, in Python and in TypeScript. The parity test keeps them equal |
| Data | No new format. Saved commands are checked before they are replayed |
| Security | No known vulnerability, no new package, no inline style |
| Performance | All budgets met. The bank costs about half of what the car lesson costs |
| Accessibility | Automatic checks pass, also with large text. This is not a claim of conformance |
| Academic accuracy | 18 statements with sources, three of them judgments for a reviewer |

## What this review cannot say

Whether students understand encapsulation better after the bank. Whether a person who uses a screen reader can follow a request comfortably. Whether the Arabic reads naturally. Whether an instructor accepts the three judgments and question 5. Whether another developer would add a third lesson as easily. For that we need people.
