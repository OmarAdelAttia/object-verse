# Review of phase 2: the lesson _Abstraction_

**This is a self-review by AI.** The same AI built the lesson and reviewed it from the points of view that the owner asked for: architecture, academic accuracy, accessibility, security and performance, and in addition frontend, rules and storage, tests, motion and translation. No architect, professor, accessibility specialist, security engineer, translator or other person has reviewed it. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 22, 2026. **Object:** Lesson 4.1 _Abstraction_ with the coffee machines and the light switch, and every change outside the lesson that it needed, after the [review of lesson 3.1](phase-2-encapsulation-review.md). The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with A, so that they do not mix with earlier findings.

**Result:** No known critical or high defect is left. The automatic checks found one high defect, which is repaired: with large text on a phone, a heading and a button of the lesson ran out of their space. The review also found a defect of lesson 3.1, which is repaired too: with reduced movement, the cash machine showed the results of its checks before their turn. Three low points stay open, each with its reason.

## Principal software architect

The coffee machines are the second lesson built on the shared lesson page ([ADR 0016](../decisions/0016-lesson-architecture.md)). They needed no new decision, and the page itself changed only in its styles, to repair A3 below. Their folder hands the page the same six parts as the other lessons, and their rules are a package of their own without screen code ([ADR 0003](../decisions/0003-simulation-engine.md)). Their pictures move with CSS keyframes that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)), and the code panel shows programs that are not run in the browser ([ADR 0011](../decisions/0011-no-code-execution.md)).

Besides the three shared places that every new lesson touches (its module in the curriculum, the types of the dictionaries and the reset in the test setup), the lesson needed one addition to shared code: a call can be marked as a call of a method that the object does not offer (`isMissing`), and each language adapter writes in a comment how its language refuses it. The transparent housing is a choice of the view, like the language of the code, so it lives in a small store of the lesson outside the timeline and completes no task. No lesson imports another one, in either direction.

No finding.

## Senior frontend engineer

The machines keep their size when the housing changes, because the window and the closed front take the same place. Every button stays enabled, also with an empty tank, because the refusal belongs to the contract.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| A1 | Low | After _By hand_, the caption needs more than the two lines it reserves, so the buttons below it move. At 1440 × 900 pixels the caption grows from 68 to 94 pixels after _By hand_ on the capsule machine and to 100 pixels on the bean machine, and the buttons move down by 26 and 31 pixels. A second click at the same place can hit another button. In the reference picture of developer mode, a button that nobody had clicked looked hovered, because it had moved under the resting pointer | `features/learning/workbench/CaptionBar.module.scss` | **Open.** Room for the longest caption of a lesson, or the buttons above the caption, would change every reference picture of every lesson, so it waits for a change of its own (backlog B-39). The picture test moves the pointer away before it takes the picture | The developer picture was made again and looked at |

## Senior backend engineer

The rules of both machines are one class in the engine, `CoffeeEngine`, with a tank of 3 cups. A request runs the steps of the machine in order, and only the pump needs water. A program that calls the steps itself stops at the first step that the machine does not offer, before anything runs. Saved commands are checked by `isCoffeeCommand` before they are replayed.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| A2 | Low | After the first request, the states of the coffee machines were not frozen, unlike the snapshots of the cars and the bank. Code that changed one by mistake would have changed the recorded past | `packages/simulation-engine/src/coffee.ts` | Every state and every machine in it is frozen | A new test checks the states of three requests. It failed before the repair and passes after it |

## Security engineer

No finding. Checked:

| Topic | Result |
| --- | --- |
| Known vulnerabilities | None, `pnpm audit` on December 22, 2026 |
| Deprecated packages | None, `pnpm audit deprecations` |
| New packages | None. The lockfile and every `package.json` are unchanged |
| New code of the lesson | No inline style, no HTML from a string, no `eval`, no access to storage or to the network. Only the shared session stores progress, and the view of the housing is not stored at all |
| Input of learners | Only buttons. The lesson has no text field |
| Saved data | Checked field by field before it is replayed, see above |
| Security policy | Unchanged. Every journey of the coffee machines runs under it and fails on a violation |
| A tool that was refused | Lighthouse was not tried again. On December 21, 2026, pnpm refused version 13.9.0 because of a trust downgrade of its dependency `chromium-bidi` ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)), and the rule stays as it is |

## QA automation engineer

The lesson brought tests on every level: the rules of the engine with every refusal, the code and sentences of every step, the lesson in a simulated browser, a parity test that gives the same requests to the classes in Python and TypeScript and to the engine, a journey in three browsers with full and without movement, the separation from the bank, a way with the keyboard alone, axe in states that only appear after an action, reference pictures, five frames of the bean machine and the budgets. The parity test also asks Python and the TypeScript compiler how they refuse a step of the capsule machine, so the comment in the code panel says what really happens.

The repairs were seen to fail their tests once: A1 of this review in the run that found it, A2 and A4 by removing the repair on purpose. Without the repair of A4, the frames with reduced movement differ by only 21 and 27 pixels, because a dimmed lamp is pale. They fail, but a smaller fault of the same kind could pass.

One run of all browser tests had a failure that was not a defect: axe on a page in Arabic stopped with `net::ERR_NETWORK_IO_SUSPENDED` while the computer was suspended. The test passed when it was repeated.

No finding.

## Accessibility specialist

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| A3 | High | With text twice the usual size on a phone of 390 pixels, the headings _Implementation_ and _Implementation hiding_ of the step _Name the ideas_ ran 20 pixels out of their column, and the first _Copy code_ button of the step _Read the code_ reached 9 pixels beyond its bar, 25 in Arabic. Six tests failed: large text on a phone, in English and Arabic, in three browsers | `styles/global.scss`, `features/learning/steps/Steps.module.scss`, `features/code/Code.module.scss` | A heading breaks a word that does not fit, and the headings of terms also hyphenate. The bar above code wraps, and its copy button stays at the end of its line. This helps every lesson | The tests pass. The headings fit their 326 pixels, and the buttons end 16 pixels inside the bar. WebKit hyphenates _Implementa-tion_. The Chromium and Firefox of Playwright break the word without a hyphen, before its last letter. Real browsers were not checked |
| A5 | Low | In the colors of the system, the glow of a lit bulb disappeared, so a lit bulb looked like a dark one. Only the sentence below told them apart | `SwitchLab.module.scss` | A lit bulb is filled with the system color `Highlight` | Firefox with replaced colors, light and dark: a lit bulb is filled, a dark one is only outlined. No reference picture covers it. The picture with the colors of the system shows the workshop of lesson 2.1 |

**About pictures with the colors of the system:** Chromium in Playwright answers the media query for forced colors, but it draws the label of every pressed button as a white block, also the pressed bulbs and _See inside_. Firefox, which replaces the colors for real, shows them readable. This is why the [forced-colors test](../../tests/visual/forced-colors.spec.ts) uses Firefox. How Edge and Chrome on Windows show them is part of [checklist 6](../accessibility/manual-checklists.md#6-high-contrast).

Checked without a finding: the lamps and keys tell done, failed and not reached apart by their symbols, a step that does not exist is crossed out and marked with a cross, and the gauge says its water in words. Every lamp also says its result to screen readers. _See inside_ and the switch say whether they are pressed, and the focus stays on a button after it is used. This is not a claim of conformance with WCAG.

## Performance engineer

No finding. The coffee machines add 29.2 KiB of script in English and 31.1 in Arabic after the start page, about half of what the car lesson adds, because they need no animation library. Their own file has 7.2 KiB. The start page grew by 0.8 KiB to 161.0 KiB, 9.0 KiB below our own limit. The bank grew by 0.5 KiB, because three icons that it shares with the coffee machines now come in a small file of their own. Opened directly by a link, the coffee machines need 277.5 KiB in English, because they show the two statements that create them in the code font from the first step. Lighthouse was not run, see the security table. No code of the lesson asks for animation frames or starts a timer. These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

## Creative director

The storyboards [10 to 12](../animations/storyboards.md#storyboards-of-version-03) describe the movement. A request ends after at most 1.85 seconds. Each step lights in turn, a failed pump and a missing step shake, and the cup fills. Nothing moves without a request, so the lesson needs no button that stops movement.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| A4 | Medium | With reduced movement, a lamp that fades in from 40 % showed its tick or cross, dimmed, from the first moment of a request, before its turn. The coffee machines had it while they were built. The cash machine of lesson 3.1 has had it since version 0.2.0, which this review found in frames at 0 and 500 ms | `CoffeeMachine.module.scss`, `CashMachine.module.scss` | Until its turn, a lamp keeps the look of an empty lamp, with reduced movement as with full movement | Frames before and after the repair. Two new reference frames of each machine with reduced movement, on both platforms, each one looked at. Without the repair both tests fail |
| A6 | Low | The keys below the bean machine look like keys that can be pressed. They only show the steps that anybody may call, and _By hand_ presses them | `CoffeeStage.tsx`, `CoffeeStage.module.scss` | **Open.** A usability test shows whether learners try to press them (backlog B-38) | – |

## Computer science professor

**An AI cannot replace this review.** The lesson makes 17 statements. Each one names its source in [claims and sources](../curriculum/claims-and-sources.md#lesson-41-abstraction). The AI opened and read the 12 sources on December 21, 2026, two papers in scanned copies, because their publisher refuses automatic access. Four statements were run instead of only read: Python raises `AttributeError` for a missing method when the line runs, the TypeScript compiler reports error TS2339 before the program runs, every program prints the output shown under it, and the classes behave like the animation. The lesson names its simplifications: one machine has one inside, while one interface can have many implementations at the same time, and the classes only count the water.

Two statements are judgments that a reviewer should check: how abstraction and encapsulation differ (row 16), and the advice when an abstraction is worth it (row 17).

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| A7 | Low | Quiz question 4 has one correct option for both languages, although TypeScript refuses the call before the program runs. Its TypeScript program only runs because a comment, `// @ts-expect-error`, silences the compiler, so a student can defend "The program stops before it prints anything" | `content/lessons/abstraction/*.json`, `content/code-examples/abstraction/typescript/quiz-missing-step.ts` | **Open** for the reviewer, question 8 of the [review package](../curriculum/review-academic.md) | – |

## Translation

The lesson has 356 texts in each language, and its pictures 43. Every key exists in both languages. In the interface no text is new, and two changed: the title of the start page and the introduction of the roadmap, which now name three open lessons. The Arabic texts are translations by AI and say so. The [translation review](../curriculum/review-translation-ar.md) lists the new terms and four more points where the translation is unsure, among them the names of the steps and the forms of the cups.

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | The second lesson built on the shared page. One small addition to shared code, no new decision |
| Readability | 153 TypeScript files, the largest has 247 lines. The largest file of the lesson has 198 |
| Type safety | No `any` and no `!` in the source. 16 type assertions, 11 of them where JSON, saved data, a list of files or the browser hands something over |
| Unnecessary abstraction | None found. The lesson uses the six parts of the page, and one store for the view |
| Duplicate logic | The rules of the coffee machines exist three times on purpose: in the engine, in Python and in TypeScript. The parity test keeps them equal |
| Data | No new format. Saved commands are checked before they are replayed, and every recorded state is frozen |
| Security | No known vulnerability, no new package, no inline style |
| Performance | All budgets met. The coffee machines cost about half of what the car lesson costs |
| Accessibility | Automatic checks pass, also with large text. This is not a claim of conformance |
| Academic accuracy | 17 statements with sources, two of them judgments for a reviewer |

## What this review cannot say

Whether students understand abstraction better after the coffee machines, and whether they tell it apart from encapsulation. Whether learners try to press the keys of the bean machine. Whether a person who uses a screen reader can follow a request comfortably. Whether the Arabic reads naturally. Whether an instructor accepts the two judgments and question 4. Whether Edge and Chrome on Windows show pressed buttons in high contrast as Firefox does. For that we need people.
