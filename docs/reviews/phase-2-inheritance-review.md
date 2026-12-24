# Review of phase 2: the lesson _Inheritance_

**This is a self-review by AI.** The same AI built the lesson and reviewed it from the points of view that the owner asked for: architecture, academic accuracy, accessibility, security and performance, and in addition frontend, rules and storage, tests, motion and translation. No architect, professor, accessibility specialist, security engineer, translator or other person has reviewed it. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 22, 2026. **Object:** Lesson 5.1 _Inheritance_ with the vehicle family and the tickets, and every change outside the lesson that it needed, after the [review of lesson 4.1](phase-2-abstraction-review.md). The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with I, so that they do not mix with earlier findings.

**Result:** No known critical or high defect is left. The review found seven medium defects and repaired six of them: two parts of one step kept separate fares, quiz answers showed the backticks of their code, a screen reader heard the parts of a row as one word, the lesson called a field of Python private and said that constructors are not inherited, and the Arabic definition of a subclass said the opposite of the English one. The seventh stays open: on a laptop, the vehicle family is taller than the column beside the text. Of 16 low findings, 14 are repaired and two stayed open, and three statements wait for a reviewer. One of the two, I14, was repaired afterwards with B-49.

## Principal software architect

The vehicles are the third lesson built on the shared lesson page ([ADR 0016](../decisions/0016-lesson-architecture.md)). They needed no new decision. Their folder hands the page the same six parts as the other lessons, their rules are a package of their own without screen code ([ADR 0003](../decisions/0003-simulation-engine.md)), their pictures move with CSS that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)), and the code panel shows programs that are not run in the browser ([ADR 0011](../decisions/0011-no-code-execution.md)).

Besides the three shared places that every new lesson touches, the lesson changed shared code in three small ways: the state table can name a field that an object does not have (`isAbsent`), quiz answers are rich text, so code in them looks like code, and the lessons share one number format (`apps/web/src/i18n/numbers.ts`). The order of a request is counted once, in beats, in `familyPicture.ts`, and handed to the styles as custom properties. The fare of the tickets is shared by both parts of the transfer step in a small store outside the timeline, like the transparent housing of lesson 4.1, so it is not recorded and completes no task. No lesson imports another one.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| I1 | Low | The patterns document said that there is no `extends` between classes in the whole project. The drivers of the browser tests for the bank and the coffee machines had extended the driver of a lesson since lessons 3.1 and 4.1 | `docs/architecture/patterns.md` | The document says that the code of the app has no `extends`, apart from the example programs of lesson 5.1, and shows the drivers as the place where inheritance fits: each one is a kind of driver of a lesson and only adds its buttons | `pnpm docs:check` compares the quoted code with `tests/support/app.ts` |

## Senior frontend engineer

The picture shows the classes as blueprints, `Vehicle` above its three subclasses, and the objects below them. A call outlines each class it looks at, marks _Not here_ or the method that ran, and the bubble names the class whose code made the sound.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| I2 | Medium | The two parts of the transfer step show the same ticket classes, but each kept a fare of its own. A new fare in the first part did not reach the second, which contradicted the rule of the step: a change in `Ticket` reaches every subclass that uses its code | `TicketLab.tsx` | Both parts read one fare from `ticketFare.ts`. The test setup resets it with the other stores | The component test sets a new fare in the first part and reads the prices of the second. With a separate fare for the second part it failed, and it passes now. The reference picture of the tickets shows the second part at the new fare, on both platforms |
| I3 | Medium | Quiz answers that name code showed its backticks, in this lesson and in the bank since version 0.2.0 | `AnswerChoices.tsx` | Answers are rich text. Repaired on `main` as a change of its own, before this lesson was merged | Browser tests choose an answer by the words that the page shows |
| I4 | Low | The tag _No change_ appeared and disappeared below a vehicle and moved everything below it | `VehicleBay.module.scss` | The tag lies over the picture and takes no room | Reference pictures of the vehicles at three sizes |
| I5 | Low | A vehicle that was not built yet was marked _No change_ after a call on another one | `VehicleBay.tsx` | Only a built vehicle is marked. An empty place says _Not built yet_ | Component test and reference pictures |
| I6 | Low | In _Developer_ mode, code such as `super().__init__(4)` broke inside a name in a narrow card | `VehicleStage.tsx` | A break is offered after each dot | Reference picture of developer mode |
| I7 | Low | In _Real life_, the sentences of the ticket lab named the tickets by their classes, while the cards used everyday names | `TicketLab.tsx` | Sentences name everything as the cards of the same mode do | Component test in both modes |
| I8 | Low | Each part of the transfer step started with a sentence that offered the action of the other part | `TicketLab.tsx`, `locales/*/inheritance.json` | Each part starts with its own sentence. The second names no number, so that a new fare does not make a screen reader announce both | Component test |
| I9 | Medium | On a laptop with 1440 × 900 pixels, the family, its caption and its buttons need 1,005 pixels in _Real life_, more than the column of 900 pixels beside the text. The stage alone is 800 pixels high. A learner scrolls the column to reach the buttons and back to see the call | `VehicleStage.module.scss`, `LessonPage.module.scss` | **Open.** Until a wider workbench or folding blueprints (backlog B-46): the marks stay after a call, the bubble names the class that ran, _Replay it_ shows every call again, and in full screen everything fits, with the buttons ending at 815 pixels | Measured in Chromium at 1440 × 900 and 1920 × 1080, where everything fits |
| I10 | Low | Firefox breaks `km/h` after the slash in a narrow card | `VehicleBay.module.scss` | **Open.** A word joiner would prevent it, but it also changes every text that tests compare (backlog B-47) | – |

## Senior backend engineer

The rules are one class in the engine, `VehicleEngine`. It knows which class writes which method, which methods call the one above with `super`, and which fields each constructor sets. A build names the parts of the constructors in their order, the base class first, and a call names the classes it searched and the methods that ran. The tickets of the transfer step are a function of the fare, `priceCall`, without a timeline.

No finding. Checked: every recorded state and every vehicle in it is frozen, saved commands are checked by `isVehicleCommand` before they are replayed, and a refused call changes nothing.

## Security engineer

No finding. Checked:

| Topic | Result |
| --- | --- |
| Known vulnerabilities | None, `pnpm audit` on December 22, 2026 |
| Deprecated packages | None, `pnpm audit deprecations` |
| Secrets | None. `gitleaks` 8.30.1 found nothing in the 122 changed and new files nor in the commits of the branch, and a search found no personal data in them |
| New packages | None. The lockfile and every `package.json` are unchanged |
| New code of the lesson | No HTML from a string, no `eval`, no timer, no access to storage or to the network. The only styles that the code sets are the beats: custom properties that React sets through the CSS object model, which the security policy allows, unlike a style attribute in the HTML. Only the shared session stores progress, and the fare of the tickets is not stored |
| Input of learners | Only buttons. The lesson has no text field |
| Saved data | Checked field by field before it is replayed, see above |
| Security policy | Unchanged. Every journey of the vehicles runs under it and fails on a violation |
| A tool that was refused | Lighthouse. On December 22, 2026, pnpm still refused version 13.9.1, because of the same trust downgrade as version 13.9.0 ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)). The rule stays as it is |

## QA automation engineer

The lesson brought tests on every level: the rules of the engine with every refusal, the code and sentences of every step, the lesson in a simulated browser, a parity test that gives the same requests to the classes in Python and TypeScript and to the engine, a journey in three browsers with full and without movement, the separation from the coffee machines, a way with the keyboard alone, axe in states that only appear after an action, reference pictures with five frames each of the truck and of a call of the car, a picture in the colors of the system, and the budgets.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| I11 | Low | The lesson names error TS2377 for a constructor without `super`, but no test asked the compiler for that number. The ticket classes of the transfer step had no parity test, although the ticket lab shows their prices and calls | `packages/language-adapters/test/vehicle-parity.test.ts` | One test removes the expectation from the program, asks the compiler for its error and finds the number in the text of both languages. Two tests run the ticket classes of both programs with every fare of the lab and compare prices, the methods that ran, the class that each one extends and which ones write `price` | With TS2376 written into the English text, the test failed. It passes with the right number |
| I12 | Low | The shuffle of the random scenarios in the new parity test swapped two values that the compiler cannot prove to exist, so `pnpm typecheck` would have failed. The first complete run had stopped at the formatting check before it reached the types | `vehicle-parity.test.ts` | Both values are checked before the swap | `pnpm typecheck` passes |

The repair of I3 went to `main` first. Its first run on GitHub failed in the browser tests, because they had not run on the Mac before the push: the bank still chose answers by their old text. The second run passed after `plain()`. Since then the complete check runs before every push.

## Accessibility specialist

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| I13 | Medium | A screen reader read the parts of a row as one word, such as "6 wheels0 km/h" or "LoadNot found". The items of a flex row look apart, but nothing separated their text | `VehicleBay.tsx`, `VehicleStage.tsx` | A space as text between the parts | Component tests read the text of each row as a screen reader gets it |
| I14 | Low | On a phone 390 pixels wide, the state table of three built vehicles is wider than the screen in English, so the column of the truck is cut off. It was found in the reference pictures of this review. The table is a named region that the keyboard can focus and scroll, and WCAG 1.4.10 lets a data table scroll sideways, but only the cut shows that more follows | `StateTable.module.scss` | **Repaired afterwards,** on December 25, 2026, with B-49: when the columns do not fit, every object gets a table of its own ([ADR 0020](../decisions/0020-state-table-layout.md)) | Seen at 390 pixels on both platforms. With two objects, as in the other lessons, the table fits. Now tested at 320 pixels and with extra large text in three browsers |

**About the colors of the system:** A new picture takes both blueprints after a call that found nothing, in Firefox with replaced colors. The dashed outline and the words _Not here_, _Not found_, _No change_ and _Not built yet_ stay readable without color. How Edge and Chrome on Windows show it is part of [checklist 6](../accessibility/manual-checklists.md#6-high-contrast).

Checked without a finding: each mark says its meaning in words, which screen readers read as _ran first_ and _ran second_, a field that an object does not have is named in words, the focus stays on a button after it is used, and every call ends in one sentence of the caption, in the state table and in the transcript. The [checklists](../accessibility/manual-checklists.md) have a path through the vehicles now. This is not a claim of conformance with WCAG.

## Performance engineer

No finding. The vehicles add 33.5 KiB of script in English and 35.5 in Arabic after the start page, a little more than the bank (30.3) and the coffee machines (29.5) and about 58 percent of what the car lesson adds (57.6). Their own file has 10.8 KiB, because the lesson has two pictures, the family and the tickets. The start page grew by 0.8 KiB to 161.8 KiB, 8.2 KiB below our own limit and 6.9 in Arabic: it loads the outline of one more lesson, and the router, the loader of lesson contents and the translations know one more. The coffee machines grew by 0.3 KiB, because the number format that they now share with the vehicles comes in a small file of its own. Opened directly by a link, the vehicles need 244.2 KiB in English, less than the other lessons, because their first step shows no code and the code font arrives later. Lighthouse was not measured, because pnpm still refuses version 13.9.1 ([Lighthouse](../performance/budgets-and-results.md#lighthouse)). No code of the lesson asks for animation frames or starts a timer. These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

## Creative director

The storyboards [13 to 15](../animations/storyboards.md#storyboards-of-version-04) describe the movement. Building a truck ends after 1.5 seconds: `Vehicle` sets its part first, and the cargo bed of `Truck` comes last. A call ends after at most 1.8 seconds: each class it looks at is outlined, and one beat later it either finds the method or says _Not here_. A new fare fades in within 0.25 seconds. Nothing moves without a request, so the lesson needs no button that stops movement.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| I15 | Low | The readouts of a vehicle, its speed and its crates, changed before the picture showed the call reach the method that changed them | `familyPicture.ts`, `VehicleBay.module.scss` | Every readout waits for the beat of its effect, with full and reduced movement | Five frames each of the truck and of the car's horn, and two of the horn with reduced movement, on both platforms, each one looked at |

## Computer science professor

**An AI cannot replace this review.** The lesson makes 22 statements, and [claims and sources](../curriculum/claims-and-sources.md#lesson-51-inheritance) lists each with its source or the reason why it has none. 19 have a source whose passage was read. Three wait for the reviewer: the names of two kinds of inheritance, which no source uses, overloading, which has no source yet, and the advice, which is a judgment. The AI opened and read the 21 sources on December 22, 2026. Eight statements were also checked by running code, among them the error of a constructor without `super`, the refusals of loading the car in both languages, every program output, and the behavior of the classes and the tickets compared with the animation. The lesson names its simplifications: the numbers are invented, a brake stops at once, and the browser shows a simulation of the code.

Three statements wait for a reviewer: the names multilevel and hierarchical inheritance, which the sources describe without naming them (row 8), overloading, which lesson 6.3 will cite (row 12), and the advice when inheritance is worth it (row 22).

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| I16 | Medium | The lesson said that the speed is private in both languages. TypeScript enforces `#speed`, but the underscore of `_speed` in Python is only a convention | `content/lessons/inheritance/*.json` | The mix-up of _Inheritance_ and the part _Vehicle_ of the code say that TypeScript makes sure and Python only asks. A new source: the Python tutorial, 9.6 | Read on December 22, 2026 |
| I17 | Medium | The mix-up of _Constructor chaining_ said that constructors are not inherited like methods and that each class writes its own. This holds in Java. Python inherits `__init__` like any method, and JavaScript gives a class without a constructor one that passes all arguments to `super` | `content/lessons/inheritance/*.json` | The mix-up says when a subclass replaces the constructor and has to call `super`, what Python and TypeScript do without one, and that Java does not inherit constructors. A new source: MDN on `constructor` | Read on December 22, 2026 |
| I18 | Low | The definition of _super_ did not name `base`, although the curriculum lists both words and the references cite the keyword of C# | `content/lessons/inheritance/*.json` | "C# writes `base` instead of super" | – |
| I19 | Low | Four sentences said a little more than the code shows: `Car` writes no method, although its constructor is a method in Python. Each constructor calls `super(4)` and then sets its own fields, although only the car hands over 4 and only the truck has a field of its own. "The code of Truck changes" the speed, although only methods of `Vehicle` do. TypeScript asks for `override`, which it does only with the rule `noImplicitOverride` | `content/lessons/inheritance/*.json` | Each sentence says exactly what the code does, in both languages | The examples turn `noImplicitOverride` on, and their type check runs with it |

## Translation

The lesson has 372 texts in each language, and its pictures 87. Every key exists in both languages. In the interface no text is new, and the start page and the roadmap name four open lessons. The Arabic texts are translations by AI and say so. The [translation review](../curriculum/review-translation-ar.md) lists the new terms and four more points where the translation is unsure, among them the cargo bed beside the crates and the two ways of writing a call through `super`.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| I20 | Medium | The Arabic definition of _Base class and subclass_ said «والصنف الذي يُبنى عليه صنف فرعي», "the class that is built on is a subclass". That reverses the English and contradicts the sentence before it | `content/lessons/inheritance/ar.json` | «وكل صنف يَبني عليه هو صنف فرعي», with the vowel that prevents the misreading | Read again beside the English, with all concepts, steps, quiz texts and closing texts of the lesson |
| I21 | Low | The third limit of the analogy said that the numbers "only stand for real behavior". The Arabic read as "represent nothing but real behavior", the opposite of what is meant | `content/lessons/inheritance/*.json` | Both languages say that the numbers are invented and stand in for real behavior | Same |
| I22 | Low | In Arabic, the state table of the vehicles put no right-to-left mark before a value, unlike the tables of the bank and the coffee machines. A value that begins with a number, such as the wheels, had no Arabic letter to set its direction | `VehicleState.tsx` | The same mark first, as in the other lessons | A component test reads the wheels in Arabic with the mark first |
| I23 | Low | A repair of this review wrote the languages with masculine verbs, «ويضمن TypeScript», while the lesson treats them as feminine everywhere else. An English feedback said "belongs into" | `content/lessons/inheritance/*.json` | «وتضمن TypeScript», and "belongs in" | Every verb beside a language name was listed and is feminine |

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | The third lesson built on the shared page. Three small additions to shared code, no new decision |
| Readability | 170 TypeScript files in the source. The largest are the rules of the vehicles with 301 lines and their stage with 276 |
| Type safety | No `any` and no `!` in the source. 18 type assertions, 13 of them where JSON, saved data, a list of files or the browser hands something over |
| Unnecessary abstraction | None found. The lesson uses the six parts of the page, one store for the fare and one module for the beats |
| Duplicate logic | The rules of the vehicles and the tickets exist three times on purpose: in the engine, in Python and in TypeScript. The parity test keeps them equal |
| Data | No new format. Saved commands are checked before they are replayed, and every recorded state is frozen |
| Security | No known vulnerability, no deprecated or new package, no secret. The code sets styles only through the CSS object model |
| Performance | All budgets met. The vehicles add a little more than the bank and the coffee machines, because the lesson has two pictures |
| Accessibility | Automatic checks pass, also in the colors of the system. This is not a claim of conformance |
| Academic accuracy | 22 statements, 19 of them with a source that was read, three open for a reviewer |

## What this review cannot say

Whether students understand inheritance better after the vehicles, and whether they choose composition where it fits. Whether learners on a laptop find the buttons below the family without help. Whether a person who uses a screen reader can follow a call that climbs through the classes. Whether the Arabic reads naturally. Whether an instructor accepts the names of the kinds of inheritance and the advice. For that we need people.
