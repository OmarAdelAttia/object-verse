# Review of phase 1

**This is a self-review by AI.** The same AI wrote the code and reviewed it from eight points of view. No architect, accessibility specialist, professor or other person has reviewed the project. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 19 and 20, 2026. **Object:** Version 0.1.0, all source files, texts and configurations.

**Result:** No known critical or high defect is left. Four points stay open on purpose.

## How to read the tables

| Severity | Meaning                                                                             |
| -------- | ----------------------------------------------------------------------------------- |
| Critical | Teaches something wrong, loses data or makes the lesson impossible                  |
| High     | A group of people cannot finish, or learns something wrong. Or the team cannot work |
| Medium   | A detour, a missing explanation, a risk for later                                   |
| Low      | Small, but worth the minute                                                         |

No critical defect was found. The recommended solution is the one that was built, unless the row says **open**. "Retest" names the check that fails without the repair.

## Principal software architect

The layers hold: rules in packages without a browser, content as data, the web app on top. The simulation knows nothing about React and is easy to test. One interface has only one implementation today, the storage for progress. It stays, because the second one is planned for phase 6 and the tests already replace it.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| 1 | Medium | Stores and services imported from a feature, and features from the app frame. Seen in the import graph | `stores/`, `services/`, `features/` | Files moved to the layer they belong to. A lint rule knows the order of the layers | `pnpm lint` |
| 2 | Medium | The script for the theme in `index.html` knew only two themes, so a third one would have flashed in the wrong colors | `apps/web/index.html` | The script takes any saved name | Three cases in `preferences.spec.ts` with blocked app scripts |
| 3 | Medium | The note "not reviewed yet" was a fixed text, so it could have become false without anybody noticing | `AboutLesson.tsx` | The note comes from the status in the lesson file | `lesson.test.tsx` |
| 4 | Low | The web app listed a library it never used (`zod`) | `apps/web/package.json` | Removed | Types, tests |
| 5 | Medium | Schema, loader and router fit exactly one lesson | `content.ts`, `router.tsx`, `LessonRail.tsx` | **Open**, backlog B-01. Two lessons show better than one what they have in common | – |

## Senior frontend engineer

The components are small (the largest file has 240 lines) and hold almost no state of their own. Everything in the workshop is derived from one recorded step.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| 6 | High | The list of steps rendered itself without end, because a selector returned a new list each time | `LessonRail.tsx` | Comparison by content | Every lesson test |
| 7 | Medium | "Answer again" after an incomplete quiz showed the warning at once | `QuizStep.tsx` | State is reset | `quiz.test.tsx` |
| 8 | Medium | 1.5 seconds after a click on a slow connection nothing had changed on the screen | `AppShell.tsx`, `index.html` | A logo after 0.4 seconds and "Loading the page…" | `preferences.spec.ts`, two pictures |
| 9 | Low | Colors, texts and exports without a user, and a lint exception without a case | Several | Removed | Script that searches for unused names |

## Senior backend engineer

There is no server yet. Reviewed were the saved data, the checks on reading it, the headers and the [data models](../architecture/data-models.md) for phase 6.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| 10 | Medium | If the browser refused to save, nothing was said. The error page even claimed that progress was saved | `storage.ts`, `LessonPage.tsx`, `StatusPages.tsx` | Saving reports its success, the lesson shows a note, the sentence is gone | `storage.test.ts`, `lesson.test.tsx`, `preferences.spec.ts` |
| 11 | Medium | The documents said that all journeys run under the security policy, but no test would have noticed its loss | `responseHeaders.ts` | A test injects a script and expects that it does not run | `security.spec.ts`. With the policy switched off it fails in all three browsers |
| 12 | Low | No caching rule for files that never change | `responseHeaders.ts` | One year, written into `_headers` | `_headers` of the build |
| 13 | Medium | The build contained no license texts, although the licenses of the libraries and fonts require them in every copy | `licenses.ts` | Every build writes `licenses.txt`, and a library without a license stops it | `licenses.spec.ts`. Without the fonts it fails |
| 14 | Low | Two open tabs overwrite each other. The last one wins | `progressRepository.ts` | **Open**, comes back with synchronization in phase 6 | – |

## QA automation engineer

The tests look for controls as people do, by role and name, and run against the production build. The review asked for each important behavior: which test fails if it breaks?

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| 15 | High | The first commit would have been refused, because the hook treated a warning about ignored files as an error. Found by committing in a copy | `package.json` | Warning switched off for this case | A commit in the copy |
| 16 | Medium | The keyboard test went on from the top when the focus was lost, and so hid defect 23 | `keyboard.spec.ts` | It follows the focus as it is | `keyboard.spec.ts` |
| 17 | Low | The complete journey ran only with animation | `lesson.spec.ts` | Runs with full and without animation | Same test, three browsers |
| 18 | Low | The accessibility scan missed the revealed prediction, the error page and the lesson that cannot save | `accessibility.spec.ts` | Scans added | No violations |
| 19 | Low | The test for cut off texts ignored definition lists. A picture showed a fault that it missed | `accessibility.spec.ts` | Added | Same test |
| 20 | Low | ESLint 9 is no longer supported by its authors, but the newest accessibility rules accept nothing newer | `package.json` | **Open**, backlog B-09. It concerns only development | – |
| 21 | Medium | Four component tests failed now and then: two in 7 of 45 repeated runs, two more only under load. They read the page before a car had faded out or a new page had arrived. One more could pass for the wrong reason | `lesson.test.tsx`, `shell.test.tsx`, `quiz.test.tsx` | `renderApp.tsx` waits in one place until a page has really arrived | 70 runs under load without a failure |
| 22 | High | Without a global pnpm every commit would have been refused, and installing pnpm as the README said fails where `/usr/local` belongs to the administrator. Found by following the README in a fresh copy | `.husky/`, `README.md` | The hooks call the tools of the project directly. The README names a way without installing pnpm | In a fresh copy and a plain shell: set up, build, tests and a good commit work. A wrong message and broken code are refused |

## Accessibility specialist

Automated checks find nothing, which proves little. The points below were found by using the app with the keyboard, large text and a narrow window, and by going through the criteria of WCAG 2.2.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| 23 | High | Six buttons disappear when they are pressed. The focus fell back to the top of the page | `useContinueAt.ts` and the components with these buttons | The focus goes to what took the place of the button ([ADR 0013](../decisions/0013-continue-at.md)) | Unit tests, `keyboard.spec.ts` |
| 24 | High | A wrong answer was announced only as "Your answer", and open questions contained a hidden "to do" | `AnswerChoices.tsx` | "Your answer, not correct", "You did not answer this question" | `quiz.test.tsx` |
| 25 | Medium | With four cars the state table was 408 pixels wide in a window of 318, and the keyboard could not scroll it in Safari | `StateTable.tsx` | Area that can have the focus | `keyboard.spec.ts` |
| 26 | Medium | Cars on the start page could not be paused (WCAG 2.2.2) | `PauseMovement.tsx` | The same button in all three places | `shell.test.tsx`, `preferences.spec.ts` |
| 27 | Medium | A finished quiz took the focus when the page was opened again | `QuizStep.tsx` | Only after checking the answers | `quiz.test.tsx` |
| 28 | Medium | High contrast hid the fuel gauge, the timeline and the selected tab | Several style files | Drawn with system colors | Picture `forced-colors` |
| 29 | Medium | With text twice as large on a phone, two pages became wider than the window, and buttons and values were cut off | `Tabs`, `ControlDeck`, `RoadmapPage`, `Steps`, `CarReadout` | Wrapping, layouts that depend on the space, icons that grow | `accessibility.spec.ts` |
| 30 | Low | The quiz said how many questions were open, but not which | `QuizStep.tsx` | "Questions 2 and 5 are still open." | `quiz.test.tsx`, `i18n.test.ts` |
| 31 | Low | VoiceOver in Safari does not call lists without markers lists. Known behavior, not yet heard by a person | `global.scss` | Empty marker instead of none | [Checklist 2](../accessibility/manual-checklists.md#2-voiceover-on-macos), pending |
| 32 | Low | Two programs in the quiz had the same name | `QuizStep.tsx` | The name contains the number of the question | `accessibility.spec.ts` |

## Performance engineer

Downloads, frames and memory were measured, not estimated. All [results](../performance/budgets-and-results.md) come from the laboratory.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| 33 | Medium | The animation asked for 60 frames per second even when all cars were parked | `useDrive.ts` | Frames only while a wheel turns | `budget.spec.ts` |
| 34 | Low | No report showed which packages fill the scripts | `bundleReport.ts` | `pnpm bundle:report`, also in CI | Output |
| 35 | Medium | The scripts of the start page use 98% of their limit | `LandingPage.tsx` | **Open**, backlog B-02. All limits are met today | `pnpm budget` |

## Creative director

The idea carries: one blueprint, several cars, and a change that touches only one of them. The picture explains and does not decorate.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| 36 | High | On a phone, _Start Car A and see_ showed the explanation while the cars stayed outside the window. The workshop began at pixel 767 of 844, so the moment that teaches was invisible | `PredictStep.tsx` | The page moves so that explanation and cars are visible together. The workshop begins at pixel 336 | `lesson.spec.ts`, three browsers |
| 37 | Medium | The red box of the error page reached down to the footer | `StatusPages.module.scss` | Height of its content | Picture `page-error` |
| 38 | Medium | On phones, long answers were squeezed beside the verdict | `AnswerChoices.module.scss` | Verdict below the answer | Picture `quiz-feedback` |
| 39 | Low | The ring around a selected car was interrupted by the scenery | `CarBay.module.scss` | Drawn above everything | Picture `focus-car` |
| 40 | Low | Arabic headlines touched each other in two lines, and a long Arabic page was wider than 320 pixels | `global.scss`, `ConceptsStep.tsx` | Own line height, wrapping | Arabic pictures, `accessibility.spec.ts` |

## Computer science professor

**An AI cannot replace this review.** It checked the statements against sources that were opened and read, and ran every program.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| 41 | Medium | Two statements of the lesson had no source that readers could see | `en.json`, `ar.json`, references | All confirmed sources are shown with the term | `lesson.test.tsx` |
| 42 | Medium | The lesson did not say when a class is worth writing, what it costs and what to use instead | `CodeStep.tsx`, lesson files | Section "When is a class worth it?" | `lesson.test.tsx` |
| 43 | Medium | The source for shared references pointed to the wrong section of the Python tutorial | References | Section 9.1 | [Claim table](../curriculum/claims-and-sources.md) |
| 44 | Low | A storyboard said "a class is not an object". In Python and JavaScript, classes are objects too | `storyboards.md` | New wording | Reading |

## Translation

The Arabic texts were checked by AI for meaning, terms, numbers, plural forms and direction. Whether they sound natural is the question of the [translation review](../curriculum/review-translation-ar.md), which is pending.

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | Eight folders with a fixed order of imports. A lint rule checks it |
| SOLID | [Examples from the code](../architecture/patterns.md), with the places where we decided against a pattern |
| Readability | Largest source file 240 lines, 103 source files |
| Maintainability | Reasons are in 14 [decisions](../decisions/README.md) |
| Type safety | No `any` and no `!` in the source. Seven type assertions, six of them where JSON or the browser hands something over |
| Responsibilities | Rules, texts, state and drawing are in different places |
| Unnecessary abstraction | None found. Interfaces exist where a second implementation is planned or tested |
| Duplicate logic | The car rules exist three times on purpose: simulation, Python, TypeScript. A test compares them |
| Edge cases | Empty workshop, four cars, limits of speed and fuel, blocked storage, damaged data, slow and failed downloads |
| Test coverage | See the [report](phase-1-report.md#results) |
| Accessibility | See above |
| Translation | Complete, not reviewed by a person |
| Animation | Six storyboards, ten compared frames, three levels of movement |
| Security | No known vulnerability in the packages, strict policy, no foreign requests, no execution of learner code |
| Performance | All budgets met in the laboratory |
| Academic accuracy | Every statement has a source or is marked as open in the claim table |

## What this review cannot say

Whether learners understand more, whether a blind student can work comfortably, whether the Arabic is pleasant to read, and whether another developer would make the same decisions. For that we need other people.
