# Review of phase 2: the lesson _Names and objects_

**This is a self-review by AI.** The same AI built the lesson and reviewed it from the points of view that the owner asked for: architecture, academic accuracy, accessibility, security and performance, and in addition frontend, rules, tests, motion and translation. No architect, professor, accessibility specialist, security engineer, translator or other person has reviewed it. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 25, 2026. **Object:** Lesson 8.1 _Names and objects_ with the research laboratory and the shared document, the shared `ArrowLayer`, and every change outside the lesson that it needed, after the [review of lesson 7.1](phase-2-object-relationships-review.md). The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with N, so that they do not mix with earlier findings.

**Result:** No known critical or high defect is left. The review found two medium defects and repaired both: the stage would never have shown its boards and its shelf side by side, and some texts of every lesson but the first showed their marks for code and bold as characters, which in this lesson also cut off long code with large text. One medium risk stays open: the start page grows with every lesson, and the curriculum plans more lessons than fit at that pace (B-61). Of sixteen low findings, fifteen are repaired and one stays open, because it concerns every lesson and gets a branch of its own (B-59). Two of the repaired ones came after the lesson had reached `develop`: N19 was found then, and N15 was repaired afterwards on a branch of its own as B-58. Defects of earlier lessons that came up on the way are listed [at the end](#found-in-earlier-lessons).

## Principal software architect

The research laboratory is the sixth lesson built on the shared lesson page ([ADR 0016](../decisions/0016-lesson-architecture.md)). Its folder hands the page the same parts as the other lessons, its rules are a package of their own without screen code ([ADR 0003](../decisions/0003-simulation-engine.md)), its pictures move with CSS that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)), and the code panel shows programs that are not run in the browser ([ADR 0011](../decisions/0011-no-code-execution.md)).

It needed one new decision. An arrow from a label to its jar has to follow both wherever the text and the window put them, in both directions of writing. [ADR 0021](../decisions/0021-arrows-measured-from-the-page.md) measures them on the page instead of placing them by hand or adding a library for diagrams. The `ArrowLayer` lies in `features/visualizer`, beside the state table, because the later lessons of module 8 need the same arrows. The shared statements learned one thing: a second name for an object can be an assignment to a name that exists already (`alias` with `isAssignment`), so TypeScript writes `backup = today;` after `let backup: Sample | null = null;`.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| N1 | Medium | The stage set its two columns inside its own container query. A container query never applies to its own container, so on every screen the boards and the shelf would have stood one above the other, and every arrow would have run along the end of the line | `MemoryStage.module.scss` | The container stays the stage, and the columns belong to `.layout` inside it. Lesson 7.1 has the same fault, which stays for B-57 | `memory-desktop.png` shows the boards beside the shelf |

## Senior frontend engineer

The stage draws the boards of labels as the call stack, with the newest on top, and the shelf of jars as the heap. Every label says in words which jar it points to, so the arrows are hidden from screen readers. Each step draws the stage anew, which starts its movement from the beginning. A jar or a board that just went is drawn once more for its exit, hidden from screen readers, which hear the caption instead. Each label has its own buttons, which stay where they are, so the focus stays on the button that was pressed.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| N2 | Low | The arrows were missing after the first render. The layer measured in its layout effect, which runs before the ref of its parent is set | `ArrowLayer.tsx` | The layer measures the `parentElement` of its own element | `arrowLayer.test.tsx` finds every arrow after the first render |
| N3 | Low | The labels that notice a reading never played their animation. The beat `reading` was not set where the labels are, which makes the whole `animation` shorthand invalid, and the browser drops it without a word | `MemoryStage.tsx` | Every beat is set on the root of the stage | `memory-reading-300ms.png` shows the labels before they turn green |
| N4 | Low | A jar that left the shelf was narrower than the others, and the dashed border of its exit dashed its lid as well | `MemoryStage.module.scss` | The leaving element has `inline-size: 100%`, and the animation changes only the border of the jar | `memory-move-450ms.png` |
| N16 | Medium | Some texts of a lesson were shown as plain text, so their marks appeared as backticks and stars: the explanation of the mistake, how a term appears in the lesson, the points of when to use an idea, the limits of the comparison and the result of a prediction. Five earlier lessons showed them, such as `**Brew**` after a prediction of lesson 4.1. In this lesson `Sample(today.readings)` and other code in such texts could not break, and ran out of its line with text twice the usual size: 24 tests failed, in both languages and all three browsers. Version 0.5.0 had repaired the same fault only for the quiz questions, where it was seen | `CodeStep.tsx`, `ConceptsStep.tsx`, `PredictStep.tsx`, and in the same way `TransferStep.tsx`, `AboutLesson.tsx`, `QuizStep.tsx` | On the branch `fix/marks-in-lesson-texts`, before this lesson. Every sentence of a lesson goes through `RichText`, also eleven texts without marks so far, and the result of a prediction keeps the code and bold of the chosen answer inside its sentence. A journey opens every page of every lesson in both languages and modes and fails when a mark shows: 20 of its 24 tests failed before the repair | `lesson.spec.ts`, `coffeeLesson.test.tsx`, the tests of large text in `accessibility.spec.ts` |

## Senior backend engineer

`MemoryEngine` keeps which sample each name of the program leads to, the frame of `measure` while it runs, and every sample that a name leads to. A sample that no name leads to any more leaves the state in the same step, and the outcome names it under `released` as it was, so the picture can draw its exit. Ids count from 1 and are never given twice. While `measure` runs, every request of the lab is refused, because the program waits for the function, so a frame can only end with `return`. The parity test runs every scenario in the engine, in Python and in TypeScript. In Python its runner holds only weak references, so it compares the step in which CPython frees a sample with the step in which the engine lets it go, and it reads the frame of the running `measure`. Its scenarios reach every outcome, also requests that the page never offers. No finding.

## Security engineer

The lesson brings no new kind of input. Its buttons send fixed requests, a saved session passes the guard of the engine, and texts are rich text that cannot add elements. The arrows are drawn from measured numbers, not from text. No script runs code of learners, and nothing is sent to a server. gitleaks found nothing in the 91 new and changed text files, a search for personal data found nothing either, and `pnpm audit` found no known vulnerability and no deprecated package.

## QA automation engineer

The journey goes through all nine steps in English with and without movement and reloads at the end. A second test keeps the progress of the laboratory apart from the assembly laboratory, and a third reads the caption of developer mode in Arabic. The keyboard test hangs labels, measures and corrects the document with Enter and Space, and checks that the focus stays on each button. Automatic accessibility checks cover the states that only appear after an action. The tests over all lessons include the new one by themselves.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| N5 | Low | The two parts of the transfer step are two instances of the picture, so the second part did not show the correction made in the first. A button that was disabled after its press sent the focus to the page | `DocumentLab.tsx`, `documents.ts` | One store keeps both documents, each part speaks only of its own button, and the buttons stay enabled | `memoryLesson.test.tsx`, `keyboard.spec.ts` |
| N6 | Low | The arrow layer had no test of its geometry, only pictures | `arrowLayer.test.tsx` | Five tests of the paths and heads: side by side and stacked, from left to right and from right to left, two arrows into one jar, an end that is missing. Changing the side of a stacked arrow to the right only fails the stacked test, as it should | `pnpm test:coverage` |
| N7 | Low | The test of the roadmap still expected six open lessons, which only the complete run of the unit tests found | `shell.test.tsx` | It expects seven open lessons and 12 planned modules | `pnpm test:coverage` |
| N17 | Low | The journey asked which element has the focus after a click on _Correct the spelling through the link_. Safari does not focus a clicked button, so the test failed in WebKit, as the traps of the project warn | `memory.spec.ts` | The journey checks that the button stays, and the keyboard test that the focus stays | `pnpm test:e2e` in WebKit |
| N18 | Low | The coverage report showed two parts of the lesson that no test reached. The arrows measured again only in a browser, because jsdom has no `ResizeObserver`, and no test read the state table of _Developer_. The thresholds passed at 99.38% of the lines, but both are behavior that a learner meets: arrows that follow larger text, and the names as the code writes them | `arrowLayer.test.tsx`, `memoryLesson.test.tsx` | Three tests with a stand-in for the observer and a font that arrives later, and the table in Python and TypeScript. Each fails when the code is broken on purpose: parts that are not observed, an observer that is never disconnected, a font that is ignored or measured after the layer went, and `None` in TypeScript | `pnpm test:coverage`: 99.71% of the lines |

## Accessibility specialist

Every event exists as a sentence, in the state table and in the transcript. The state table lists the labels of both boards with the jar they point to, and the samples with their readings. A refusal changes nothing and says why. Moving through the timeline only chooses which recorded state is shown.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| N8 | Low | The accessible name of the board of the lab included its mark _Waits for the measurement_, so the group was announced with the mark as part of its name | `MemoryStage.tsx` | The group is named by its heading only, and the mark stays inside it | `memoryLesson.test.tsx` finds the board by its exact name, also while the lab waits |
| N9 | Low | In the colors of the system, the label or the board that refused and the labels that noticed a reading looked like all the others, because those colors have no amber and no green | `MemoryStage.module.scss` | An outline in `Highlight`, the mark of the other lessons | `forced-colors-memory.png`, and an emulation in Chromium for the labels that notice |

## Performance engineer

The laboratory adds 33.0 KiB of script in English and 34.7 in Arabic after the start page, 57 percent of the workshop. Its pictures move with CSS and end by themselves after 1.2 s at most. No code of the lesson asks for animation frames or starts a timer: the arrows are measured once for each step and when the size changes.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| N10 | Medium | The start page grew by 0.3 KiB of script, 255 compressed bytes: 146 in the router and the loaders of `index`, 77 for the outline in the catalog and 30 for the texts. At this pace about 30 more lessons fit below our own limit of 170 KiB, and the curriculum plans 64 more | `index`, the catalog | **Open** as B-61. It does not block the next lessons: the start page has 162.1 of 170 KiB | `pnpm budget` |

## Creative director

Storyboards 25 to 29 were written after the build and compared with all 13 timed frames and the end-state pictures, so they describe the laboratory as it is. The arrows draw from the label to the jar, so the eye follows the name to its object, and a jar that nobody can find fades without falling: the lesson is about who reaches it.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| N11 | Low | The tests of the pictures numbered the new storyboards 24 to 26, and storyboard 24 is the library of lesson 7.1 | `visual.spec.ts` | 25 to 27, as in [`storyboards.md`](../animations/storyboards.md#storyboards-of-version-07) | Reading |
| N19 | Low | Found after the review, while B-57 was built. With movement, an arrow to a new jar ended 8 pixels above the middle of its edge, and an arrow from a label on a new board started 12 pixels above the middle of the label, also after the movement had ended. The layer measured with `getBoundingClientRect`, which includes the transform with which a part arrives, so the arrow kept the place where the part started. The same made the frame `memory-move-450ms.png` differ by 100 pixels in one run on the Mac, because the first callback of the `ResizeObserver` falls at a slightly different moment of the arrival | `ArrowLayer.tsx` | The layer adds up the offsets of the layout, which leave every transform out, so each arrow points to where its part comes to rest. Repaired on `fix/arrows-at-rest` | Two tests in `arrowLayer.test.tsx` fail with the old measure. In the app the tip moved from 80 to 88, the middle of the jar, as without movement. Ten pictures on the Mac and nine on Linux, each looked at, and the three storyboards of the laboratory passed five runs each |

## Computer science professor

The lesson makes 16 claims. Twelve rest on sources that were read (the Python documentation, MDN and cppreference), and four were checked by running the programs. The [claims](../curriculum/claims-and-sources.md#lesson-81-names-and-objects) list five deliberate simplifications, and the lesson names the three that a learner could take for the truth in its limits of the analogy: places on the shelf, the moment at which an object is freed, and the readings drawn inside the jar. The terms _stack_ and _heap_ appear as conceptual models only, as the curriculum asks.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| N12 | Low | The wording of claim 15 did not match what the programs `backup-wrong` and `backup-right` print | `claims-and-sources.md` | Rewritten from the outputs in `manifest.json` | `memory-parity.test.ts` runs both programs |

## Translation

The Arabic texts were translated by AI and wait for a bilingual reader. Nine rows of terms were added to the table of the [translation review](../curriculum/review-translation-ar.md), and six points that the AI was unsure of, such as verbs that agree with a name or with a label, and the dual for two labels.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| N13 | Low | Inside a plural, ICU reads `#` as the count, so the English captions of developer mode for `returned`, `kept` and `unreachable` would have said _object 12_ for object 2 when one name keeps it. The Arabic texts write «رقم» and have no sign | `locales/en/names-and-objects.json` | The sign is quoted, `'#'`, and a test refuses an unquoted `#` right before an argument in every dictionary | `i18n.test.ts` |
| N14 | Low | In the Arabic picture on a phone, «القارورة» stands at the end of one line and its number at the start of the next. Every message that puts a number after a word can do this | All lessons | **Open** as B-59, on a branch of its own, because it changes the texts of every lesson | `memory-ar-dark-phone.png` |
| N15 | Low | In developer mode the doc comment of `measure` in TypeScript is colored as code, because the tokenizer knows only `//`. All programs since lesson 3.1 have such comments | `packages/language-adapters` | **Repaired afterwards** as B-58 on `fix/block-comments`: the grammar of TypeScript knows block comments, and a test of the content keeps each on one line. It was expected to change the pictures of six lessons and changed two on each platform, this one and `payments-developer.png`, because the other pictures of code show Python or a part without a doc comment | `memory-developer.png` |

## Found in earlier lessons

Building this lesson showed five defects that were there before it. None of them changes what this lesson teaches.

| Item | Found | Plan |
| --- | --- | --- |
| B-57 | Lesson 7.1 has the container query of N1, and the library of its transfer step the instances of N5. Storyboard 24 names a button and two captions that the library does not have | **Repaired afterwards** on `fix/relationships-stage-columns`, with its pictures on both platforms: R20 to R22 of the [review of lesson 7.1](phase-2-object-relationships-review.md#found-after-the-review) |
| B-58 | The coloring of doc comments in TypeScript, N15 | **Repaired afterwards** on `fix/block-comments`, with two pictures on each platform |
| – | Five lessons showed the marks of some of their texts, N16 | Repaired before this lesson, on `fix/marks-in-lesson-texts` |
| B-60 | The documentation of Python and cppreference moved two addresses that the sources of lessons 3.1 and 6.1, the claims and the curriculum cite. Both still redirect | At the next check of the sources |
| – | The table of downloads still showed the texts of the interface as after lesson 6.1, and the design system named no mark of lesson 7.1 | Repaired with this lesson |

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | One new decision, the arrows measured on the page ([ADR 0021](../decisions/0021-arrows-measured-from-the-page.md)). One optional field in the shared statements |
| Duplicate logic | The rules exist three times on purpose: in the engine, in Python and in TypeScript. The parity test keeps them equal, also for requests that the page never offers |
| Accessibility | Automatic checks pass, also with large text in both modes and in the colors of the system. This is not a claim of conformance |
| Academic accuracy | 16 statements, 12 with a source that was read and 4 checked by running code. Five simplifications are named |
| Speed | 33.0 KiB after the start page. The start page has 7.9 KiB of room, and B-61 keeps it for the lessons to come |

## What this review cannot say

Whether students stop thinking that a variable holds its object after the labels and the jars, and whether they can tell a second name from a copy in code that they did not write. Whether the board of the measurement helps them understand what a function can change through its parameter, before lesson 8.2 explains it. Whether a person who uses a screen reader can follow which label points where without the arrows. Whether the Arabic reads naturally to a native speaker. These need the reviews by people and the test with students.
