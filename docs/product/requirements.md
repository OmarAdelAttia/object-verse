# Product requirements

What ObjectVerse is for, what version 0.1 has to do, and how each requirement is proven. The complete wish list of the owner is [`PROJECT_SPEC.md`](../../PROJECT_SPEC.md). If the two disagree, the owner decides.

**State:** Version 0.1 (phases 0 and 1) is built. Every requirement below is met unless its row says otherwise.

## The problem

Beginners can repeat that "a class is a blueprint" and still expect that a change to one object reaches the others. Definitions come first in many courses, and the behavior of objects stays invisible.

We treat this as an assumption and not as a proven fact. The [student research](../research/plan.md) checks it with a question before the lesson.

## The product

ObjectVerse teaches object-oriented programming by experiment. Learners predict what will happen, do it, and watch the same event as a picture, as state, as code and as a sentence. Version 0.1 teaches the one idea that everything else needs: two objects from one class are two things.

## Who it is for

| Priority in version 0.1 | Group | What they need |
| --- | --- | --- |
| 1 | University students in their first OOP course | A correct mental model, code they can read, practice for the exam |
| 1 | People who have never programmed | An explanation without jargon |
| 2 | Instructors | A demonstration for class, sources they can check |
| 3 | Visitors of the portfolio | Evidence of engineering and design quality |

Later phases add developers, interview candidates and software architects. See [personas and journeys](personas-and-journeys.md).

## What success looks like

| Goal | Measure | Target | State |
| --- | --- | --- | --- |
| Learners understand independent state | Explain it with an example of their own ([rubric 3](../curriculum/rubrics.md#3-independent-object-state)) | 4 of 5 participants | Not measured. Needs participants |
| Learners manage alone | Complete the core task without help | 4 of 5 participants | Not measured. Needs participants |
| The lesson is correct | Review by an instructor | Approved | Pending |
| The Arabic version reads well | Review by a bilingual reader | Approved | Pending |
| The product is fast and accessible | Budgets and checks below | All met | Met in the laboratory |

Five people can show problems of the design. They cannot prove that a method of teaching works.

## What version 0.1 does not contain

No accounts, no server, no database, no analytics, no AI, no 3D, no execution of learner code, and no languages besides English and Arabic. None of them is announced inside the app as if it existed. The [roadmap](../../ROADMAP.md) says when they come.

## Functional requirements

The 25 abilities that the first demonstration needs, and where each one is proven.

| # | A learner can | Accepted when | Proof |
| --- | --- | --- | --- |
| R1 | visit a landing page that teaches something at once | The first screen contains a question that can be answered and tried | Journey, pictures `start-*` |
| R2 | choose English or Arabic | The same page appears in the other language | Preferences, shell |
| R3 | choose light, dark or system appearance | The choice survives a reload, and the wrong theme never flashes | Preferences, shell |
| R4 | start learning | One button leads from the experiment into the lesson | Journey |
| R5 | open the lesson _Classes and objects_ | It opens from the landing page, the navigation and the roadmap | Journey, shell |
| R6 | read a simple real-life explanation | Real life mode is the default and needs no programming | Journey, lesson |
| R7 | watch a car blueprint being drawn | Body, wheels and engine are drawn in order, and the labels appear | Pictures `blueprint-*` |
| R8 | create several independent cars | Two new cars have equal state and different identities | Journey, `car-factory.test.ts` |
| R9 | customize each car | A color changes one car only | Journey |
| R10 | start and stop an engine | A moving car cannot be switched off, and the app says why | Boundaries |
| R11 | change the speed | Steps of 10 km/h, never below 0 and never above 60 | Boundaries, `car.test.ts` |
| R12 | see that objects are independent | After each action the app also says what did not change | Journey, lesson |
| R13 | inspect identity and attributes | The state table shows every attribute, and the identity in Developer mode | Journey |
| R14 | see the matching source code | The executed part lights up, and the program so far is written out | Journey, lesson |
| R15 | switch between Python, TypeScript, JavaScript, Java and C# | The cars stay as they are | Journey, preferences |
| R16 | control the timeline | Play, pause, restart, speed and scrubbing work | Playback, lesson |
| R17 | step backward and forward | Every position shows exactly the state that was recorded | Journey, `timeline.test.ts` |
| R18 | switch between Real life and Developer mode | The text changes, the progress does not | Journey, lesson |
| R19 | take a quiz | Unanswered questions are pointed out before the answers are checked | Journey, quiz |
| R20 | read an explanation for every answer | Also for the options that were not chosen | Journey |
| R21 | save progress on the device | Cars, position, answers and tasks are saved without an account | `lessonSession.test.ts` |
| R22 | continue after a reload | The learner returns to the same step and the same moment | Journey |
| R23 | do everything with the keyboard | The whole lesson is completed without a pointer, and the focus is always visible | Keyboard |
| R24 | do everything without animation | The whole lesson is completed with animation off, and nothing moves | Journey, preferences |
| R25 | use a desktop, a tablet or a phone | Nothing is cut off from 320 pixels upwards | Accessibility, pictures |

The short names stand for these tests:

| Name | File | Test |
| --- | --- | --- |
| Journey | [`tests/e2e/lesson.spec.ts`](../../tests/e2e/lesson.spec.ts) | "a student works through the lesson and finds everything again after a reload", with and without animation |
| Boundaries | same file | "every boundary of the car rules explains itself" |
| Playback | same file | "the recording plays and can be paused" |
| Keyboard | [`tests/e2e/keyboard.spec.ts`](../../tests/e2e/keyboard.spec.ts) | "the lesson can be completed with the keyboard alone" |
| Preferences | [`tests/e2e/preferences.spec.ts`](../../tests/e2e/preferences.spec.ts) | all |
| Accessibility | [`tests/e2e/accessibility.spec.ts`](../../tests/e2e/accessibility.spec.ts) | all |
| Lesson, quiz, shell | [`apps/web/test/`](../../apps/web/test) | `lesson.test.tsx`, `quiz.test.tsx`, `shell.test.tsx` |
| Pictures | [`tests/visual/`](../../tests/visual) | Reference images in `baselines/` |

The journeys run in Chromium, Firefox and WebKit.

## Rules of the simulation

| Rule                 | Value                                                   |
| -------------------- | ------------------------------------------------------- |
| New car              | Engine off, speed 0, fuel 10 of 10, red                 |
| Accelerate           | Adds 10 km/h and uses one unit of fuel                  |
| Refused acceleration | Engine off, tank empty, or top speed of 60 km/h reached |
| Brake                | Removes 10 km/h, never below 0                          |
| Refuel, switch off   | Only while the car stands still                         |
| Parking space        | At most four cars                                       |

The top speed of 60 and the tank of 10 were chosen together. With them a learner can reach both limits, the speed limit and the empty tank, in a few presses.

## Quality requirements

| Area | Requirement | Where it is checked |
| --- | --- | --- |
| Accessibility | WCAG 2.2 Level AA is the target. Conformance is not claimed before the manual checks are done | [Strategy](../accessibility/strategy.md) |
| Speed | At most 200 KiB of scripts and 1 MiB in total for the first page, at most 150 KiB more scripts for the lesson. Lighthouse performance at least 95. Our own limit for the scripts of the start page is 170 KiB, so that there is room before the brief is broken | [Budgets and results](../performance/budgets-and-results.md) |
| Languages | No missing text in an available language, correct plural forms, mixed text in the right order | [Internationalization](../architecture/internationalization.md) |
| Privacy | No personal data, no cookies, no request to another server | Every browser test fails on a foreign request |
| Security | A strict content security policy. Content can never inject markup | [Overview](../architecture/overview.md#security) |
| Reliability | Damaged or blocked storage never stops the lesson | `storage.test.ts`, preferences |
| Maintainability | Strict types, layers checked by the linter, coverage of at least 90% (packages), 85% (shared components) and 80% (app) | [Testing strategy](../testing/strategy.md) |
| Honesty | Simulations are called simulations, and drafts are called drafts | Code tab, footer, _About this lesson_ |

## Risks

| Risk | Effect | What we do |
| --- | --- | --- |
| The lesson contains an academic error | Students learn something wrong | [Claim table](../curriculum/claims-and-sources.md), visible draft status, review package for an instructor |
| The Arabic text sounds translated | Arabic learners feel second class | Review package for a bilingual reader |
| The animation entertains and does not teach | Nice, but useless | Prediction before and transfer question after each animation, student research |
| The project is far too large for one person | Nothing gets finished | Every phase is usable alone. Unfinished things stay out of the app |
| The first page is close to its script budget | Phase 2 breaks the budget | Backlog item B-02 comes before new features |

## Decisions that only the owner can make

1. Which license applies to the code and which to the lesson texts? Nothing is chosen yet, so others may not reuse the project.
2. Where will the app be hosted, and under which address?
3. Who reviews the lesson and the Arabic text?
4. May students be invited to the research, and does the university have to approve it?
