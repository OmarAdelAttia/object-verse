# Review of phase 2: the lesson _Polymorphism_

**This is a self-review by AI.** The same AI built the lesson and reviewed it from the points of view that the owner asked for: architecture, academic accuracy, accessibility, security and performance, and in addition frontend, rules and storage, tests, motion and translation. No architect, professor, accessibility specialist, security engineer, translator or other person has reviewed it. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 25, 2026. **Object:** Lesson 6.1 _Polymorphism_ with the checkout and the media player, and every change outside the lesson that it needed, after the [review of lesson 5.1](phase-2-inheritance-review.md). The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with P, so that they do not mix with earlier findings.

**Result:** No known critical or high defect is left. The review found seven medium defects and repaired six of them: revealing the prediction threw away what the learner had paid, the rows of the checkout left 36 pixels for their names with large text, quiz questions showed the backticks of their code since lesson 4.1, a screen reader heard the parts of a method as one word, and two mix-ups said more than the languages do: that the class of an object leads straight to its method, and that Java and C# need the class itself to declare an interface. The seventh stayed open: in _Developer_ mode with large text, buttons with code ran out of their box on a phone, in lessons 3.1, 5.1 and 6.1. Of seven low findings, six are repaired and one stayed open. Both were repaired afterwards with B-50. Two statements wait for a reviewer.

## Principal software architect

The checkout is the fourth lesson built on the shared lesson page ([ADR 0016](../decisions/0016-lesson-architecture.md)). It needed no new decision. Its folder hands the page the same six parts as the other lessons, its rules are a package of their own without screen code ([ADR 0003](../decisions/0003-simulation-engine.md)), its pictures move with CSS that the recorded step starts ([ADR 0015](../decisions/0015-animation.md)), and the code panel shows programs that are not run in the browser ([ADR 0011](../decisions/0011-no-code-execution.md)).

Besides the three shared places that every new lesson touches, the lesson changed shared code in four small ways: a prediction can complete the workbench with `prepare` instead of starting it again, the beats that lesson 5.1 counted for itself moved to `apps/web/src/features/visualizer/beats.ts` and `apps/web/src/styles/_beats.scss`, so that both lessons count a request in the same way, inline code in lesson texts offers line breaks through `BreakableCode`, and quiz questions are rich text like their answers. The statements of the code panel can call a function now, such as `checkout(card, 18)`, because the checkout is a function and not a method of an object. The media player of the transfer step keeps the radio station in a small store outside the timeline, like the fare of lesson 5.1, so it is not recorded and completes no task. No lesson imports another one.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| P1 | Medium | Revealing the prediction started the workbench again and threw away the payments of the first two steps. Learners reach the question before they can add the instant transfer, so the workbench never fitted the question, and the session replayed `setup` | `createLessonSession.ts`, `polymorphism/session.ts` | A prediction can name requests that complete the workbench as the learner left it, here adding the instant transfer. The session keeps what the learner did when that makes the question fit, and starts again from `setup` only otherwise. The other lessons do not use it and behave as before | Three tests of the session: completing keeps what the learner did, a workbench that cannot be completed starts again, and one that fits gets nothing added. Without `prepare` in the session the first one failed. A component test pays, reveals the prediction and finds the earlier payments still there |
| P2 | Low | `VehicleStage.tsx` of lesson 5.1 keeps an older helper of its own that offers a break after each dot, while lesson texts and the checkout use `BreakableCode` | `VehicleStage.tsx` | **Repaired afterwards,** on December 25, 2026, with B-50: the card writes its constructor with `InlineCode`, which breaks with `BreakableCode`, and the older helper is gone. The constructor now breaks before the dot, `super()` above `.__init__(4)`, and a short argument stays with its call. The picture of the vehicles in developer mode changed on both platforms and was looked at | – |

## Senior frontend engineer

The checkout shows one row for each way to pay, as the checkout page of a shop does, with the bill and the receipt above them. A payment outlines the row that was handed over, marks the `pay` that ran, changes the money and prints the answer of the class on the receipt. The instant transfer hangs below the bank transfer on a line, and when it pays, the inherited `pay` is crossed out beside the mark _Did not run_. While the lesson was built, five objects did not fit side by side as cards, so each became a row whose parts line up in columns, and the marks moved to the top edge of a row ([what the fifth lesson taught](../curriculum/lesson-format.md#what-the-fifth-lesson-taught)).

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| P3 | Low | Learners who came back to the transfer step after adding the radio station read that the player has three items and that they should add a radio station, which was in the playlist already | `PlayerLab.tsx`, `player.ts` | The first sentence reads `hasRadio` from the store of the player and says that the radio station is there already | A component test adds the station, leaves the step and comes back |
| P4 | Low | In a narrow row, the words of the receipt moved below its sign as a whole, so the sign, such as the tick of an approved payment, stood alone on a line | `CheckoutStage.module.scss` | The words are a flexible part beside the sign and wrap there | Reference pictures of the checkout at 390 pixels, on both platforms |
| P5 | Medium | With text twice the usual size, the rows of the checkout left 36 pixels for the name of each way to pay, because a column of the money sized `auto` took the rest. With normal text, the rows passed at 320 pixels | `CheckoutStage.module.scss` | A container query switches the layout of a row at 18 rem, so it follows the size of the text. Below that width the parts of a row stack, each with its name | The two browser tests with large text, in both languages and three browsers. They had failed 12 times, for this reason and for P6 and P7, and pass now |
| P6 | Low | With large text, `class InstantTransfer(BankTransfer)` in a sentence of the code step ran out of its line, because inline code offered no place to break | `BreakableCode.tsx`, `RichText.tsx` | Lesson texts break inline code after an opening parenthesis and before the dot of a member, and anywhere as a last resort | The same browser tests, and component tests of `BreakableCode` |
| P7 | Medium | Quiz questions that name code showed its backticks since lesson 4.1: three questions each in lessons 4.1, 5.1 and 6.1. The answers have been rich text since lesson 5.1, the questions were not | `AnswerChoices.tsx` | The question is rich text too, so its code looks like code and can break | A component test finds the code in the questions of the vehicle quiz written as code, without backticks. The browser tests with large text reach the quiz |

## Senior backend engineer

The rules are one class in the engine, `PaymentEngine`. It knows five objects with their starting money: the card with 40, cash with 30, the phone wallet with 25, the bank transfer with 60 and the instant transfer with 60, which exists only after it is added. Each class writes its own `pay` for the bill of 18: the bank approves the card while its money covers the bill, cash hands over notes of 10 and takes the change, the wallet pays while it holds enough, the money of a bank transfer is pending until the next day, and `InstantTransfer` overrides the `pay` of `BankTransfer`, so its money arrives at once. An outcome names the class whose `pay` ran, whether it overrode another one, the answer, the money before and after, and what was handed over and returned. The media player of the transfer step is a function of the item, `playCall`, without a timeline.

No finding. Checked: every recorded state and every object in it is frozen, saved commands are checked by `isPaymentCommand` before they are replayed, a refusal changes no money, and paying with the instant transfer before it exists or adding it twice is refused with a reason of its own.

## Security engineer

No finding. Checked:

| Topic | Result |
| --- | --- |
| Known vulnerabilities | None, `pnpm audit` on December 25, 2026 |
| Deprecated packages | None, `pnpm audit deprecations` |
| Secrets | None. `gitleaks` 8.30.1 found nothing in the 109 changed and new files nor in the commits of the branch, and a search found no personal data in them |
| New packages | None. The lockfile and every `package.json` are unchanged |
| New code of the lesson | No HTML from a string, no `eval`, no timer, no access to storage or to the network. The only styles that the code sets are the beats, custom properties that React sets through the CSS object model, which the security policy allows. Only the shared session stores progress, and the playlist of the media player is not stored |
| Input of learners | Only buttons and one group of radio buttons that chooses the way to pay. The lesson has no text field |
| Saved data | Checked field by field before it is replayed, see above |
| Security policy | Unchanged. Every journey of the checkout runs under it and fails on a violation |
| A tool that was refused | Lighthouse. On December 25, 2026, pnpm still refused version 13.9.1, because of the same trust downgrade as before ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)). The newest `puppeteer-core`, 26.3.0, still pins the same `chromium-bidi`. The rule stays as it is |

## QA automation engineer

The lesson brought tests on every level: the rules of the engine with every refusal, the code and sentences of every step, the lesson in a simulated browser, a parity test that gives the same requests to the classes in Python and TypeScript and to the engine, 40 random scenarios of 30 requests among them, a journey in three browsers with full and without movement, the separation from the vehicle family, a way with the keyboard alone, axe in states that only appear after an action, large text with five ways to pay, reference pictures with five frames of the instant transfer while it pays and two with reduced movement, a picture in the colors of the system, and the budgets.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| P8 | Low | The reference picture of _Developer_ mode cut the checkout off, because the code panel, which this mode opens first, makes the workshop taller than the window of the test | `tests/visual/visual.spec.ts` | The test uses a window of 1360 × 2200 pixels, so the whole workshop fits | The picture shows the whole checkout and its code panel, on both platforms |

The tests with large text ran for the first time in the complete check, which then found P5, P6 and P7 at once. They now belong to the first checks of a new lesson ([what the fifth lesson taught](../curriculum/lesson-format.md#what-the-fifth-lesson-taught)). A comparison of the budgets with `develop` found P12 before the commit.

## Accessibility specialist

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| P9 | Medium | A screen reader read the parts of a method as one word, such as the label of the inherited `pay`, the mark _Did not run_ and its rule. The items of a flex row look apart, but nothing separated their text, as in lesson 5.1 | `CheckoutStage.tsx` | A space as text between the parts | `spoken()` in the component tests reads the rows in both modes as a screen reader gets them |
| P10 | Low | In the colors of the system, the tail of a speech bubble became a square: it is drawn with borders, and the browser painted their transparent sides too. The bubble of the checkout and the sound bubbles of lesson 5.1 had this fault | `CheckoutStage.module.scss`, `VehicleBay.module.scss` | The tail keeps its own colors with `forced-color-adjust: none`, and only its visible side takes `CanvasText` | The new picture of the checkout in Firefox with replaced colors shows the triangle, on both platforms. For the vehicles, a probe in the same Firefox showed a triangle with the repair and a square without it. No reference picture holds a sound bubble |
| P11 | Medium | In _Developer_ mode with text twice the usual size, on a phone 390 pixels wide, buttons with code run out of their box: `account.withdraw(50)` in lesson 3.1, `motorcycle.accelerate()` in lesson 5.1, and `checkout(instant, 18)` and `playlist.append(Radio())` in this lesson. The tests with large text run in _Real life_ only | Buttons of the workbenches | **Repaired afterwards,** on December 25, 2026, with B-50: every button whose label is code writes it with `InlineCode`. It wraps at brackets and dots, a name breaks inside only when it alone is longer than the button, and on a button the lines get similar lengths. The rows of the ticket tree in lesson 5.1 ran out as well; the tree now gets smaller steps and puts each price below its name when it is narrower than 14 rem. The tests with large text run in both modes. The new rule also showed that `motorcycle.accelerate()` was 7 pixels wider than its column at 1360 pixels; it now wraps inside it | Seen with a probe at 390 pixels in Chromium, in English and Arabic |

**About the colors of the system:** A new picture takes the checkout after the instant transfer paid, in Firefox with replaced colors. The outline of the row, the crossed-out `pay` beside the dashed mark _Did not run_ and the receipt stay readable without color. How Edge and Chrome on Windows show it is part of [checklist 6](../accessibility/manual-checklists.md#6-high-contrast).

Checked without a finding: each mark says its meaning in words, among them _Asked to pay_, _ran_ and _Did not run_, and a cross beside money is read as _Not enough_. The ways to pay are one group of radio buttons, so they are one stop for the Tab key, and the arrow keys move within it. Adding the instant transfer moves the focus to _Pay 18_, and adding the radio station moves it to the button that plays it. Every payment ends in one sentence of the caption, in the state table and in the transcript. The [checklists](../accessibility/manual-checklists.md) have a path through the checkout now. This is not a claim of conformance with WCAG.

## Performance engineer

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| P12 | Low | A first version of the media player imported `flushSync` from React DOM to move the focus. The bundler then moved that module out of the script of the start page into a file of its own, which every page loaded: 0.6 KiB more on the start page | `PlayerLab.tsx` | A layout effect moves the focus once the radio station exists, before the browser shows it | `pnpm budget` and the list of files of the start page: no file of React DOM of its own, and 163.1 KiB of scripts. The component test of the focus fails without the effect |

The checkout adds 34.4 KiB of script in English and 36.5 in Arabic after the start page, a little more than the vehicles (33.7) and about 60 percent of what the car lesson adds (57.7). Its own file has 10.4 KiB. The start page grew by 0.9 KiB to 163.1 KiB, 6.9 KiB below our own limit and 5.6 in Arabic: it loads the outline of one more lesson, the router, the loader of lesson contents and the translations know one more, and inline code offers line breaks now. Every other lesson grew by up to 0.2 KiB, because the shared lesson page and the beats are a little larger. Opened directly by a link, the checkout needs 285.3 KiB in English, more than the other lessons, because its first step shows the four statements that create the ways to pay, so the code font arrives at once. Lighthouse was not measured, because pnpm still refuses version 13.9.1 ([Lighthouse](../performance/budgets-and-results.md#lighthouse)). No code of the lesson asks for animation frames or starts a timer. These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

## Creative director

The storyboards [16 to 19](../animations/storyboards.md#storyboards-of-version-05) describe the movement. A payment plays in five beats of 0.3 seconds and ends after 1.45 seconds: the checkout asks, the row that was handed over is outlined, its own `pay` fills with color, its money slides to the new amount, and the receipt prints the answer. A refusal shows a cross instead of a new amount, which shakes for 0.3 seconds. When the instant transfer pays, the inherited `pay` is crossed out in the beat in which its own one fills. A new way to pay slides into its place within 0.3 seconds. Nothing moves without a request, so the lesson needs no button that stops movement.

No finding. Checked in the five frames of the instant transfer while it pays and the two with reduced movement, on both platforms: no amount and no receipt changes before its beat, and with reduced movement the same beats fade without sliding or shaking.

## Computer science professor

**An AI cannot replace this review.** The lesson makes 17 statements, and [claims and sources](../curriculum/claims-and-sources.md#lesson-61-polymorphism) lists each with its source or the reason why it has none. 13 have a source whose passage was read, one of them in a scanned copy of the paper by Liskov, because its DOI could not be opened automatically. Two rest on running code only: the output of every program and the behavior of the classes compared with the animation. Two wait for the reviewer: overloading, which lesson 6.3 will cite, and the advice, which is a judgment. The AI opened and read the 16 sources on December 24 and 25, 2026, and every quotation in the references marks the words that it leaves out with […]. Six statements with a source were also checked by running code, among them the declared and the run-time type, `noImplicitOverride`, and the pitfall of asking for the type in both languages. The lesson names its simplifications: the numbers are invented, a card is approved while its money covers the bill, a transfer takes one day or none, and the browser shows a simulation of the code.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| P13 | Medium | The mix-up of _Run-time polymorphism_ and the explanation of a wrong answer in quiz question 7 said that the class of the object leads straight to its method. Python and JavaScript look for the method from the class of the object upward and run the first one that they find, as lesson 5.1 showed, and quiz question 3 of this lesson says that the call finds the `pay` of `GiftCard` in `Card` | `content/lessons/polymorphism/*.json` | Both say that the program does not try versions out, but looks for the method by its name from the class of the object upward and runs the first one that it finds. Claim 10 names the source of claim 9 of lesson 5.1 for Python, and question 4 of the review package asks about the new wording | Read on December 25, 2026, beside lesson 5.1 and quiz question 3 |
| P14 | Medium | The mix-up of _Interface-based polymorphism_ said that a Python class does not name its protocol at all, and that Java and C# accept an object as an interface type only if its class declares the interface. A Python class may name its protocol, it only does not have to. In Java and C#, a class also implements the interfaces of the classes that it inherits from, so an instant transfer would be a payment method there too, without naming the interface | `content/lessons/polymorphism/*.json`, `content/references/polymorphism.json` | The mix-up says that a Python class need not name the protocol and that the classes here do not, and that its class or a class that it inherits from has to declare the interface. Two new sources: the Java Language Specification SE 21, 8.1.5, and the C# language specification, 19.6.1 and 19.6.6 | Read on December 25, 2026. The curriculum, claim 5 and question 3 of the review package say the same now |

## Translation

The lesson has 389 texts in each language, and its pictures 92. Every key exists in both languages. In the interface, the start page and the roadmap name five open lessons. The Arabic texts are translations by AI and say so. The [translation review](../curriculum/review-translation-ar.md) lists ten new terms and five more points where the translation is unsure, among them صندوق الدفع for the checkout of a shop, the ways to pay without an article on the buttons, and بودكاست.

No finding of its own. The repairs of P13 and P14 changed three Arabic sentences, which were read again beside the English: the search climbs «صعودًا عبر أصنافه», as in lesson 5.1, and a class that another class inherits from is «صنفٌ يرث منه صنفُه».

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | The fourth lesson built on the shared page. Four small additions to shared code, no new decision |
| Readability | 185 TypeScript files in the source, 15 more than before. The largest are the stage of the checkout with 422 lines, the rules of the vehicles with 301 and their stage with 276 |
| Type safety | No `any` and no `!` in the source. Four type assertions more than before: two where the rules build the opening state from the list of objects, one where saved data is checked field by field, and one where the outline of the lesson comes from JSON |
| Unnecessary abstraction | None found. The lesson uses the six parts of the page, one store for the media player and the shared beats |
| Duplicate logic | The rules of the payments and of the media exist three times on purpose: in the engine, in Python and in TypeScript. The parity test keeps them equal. Lesson 5.1 kept an older helper for breaking code (P2), until B-50 replaced it |
| Data | No new format. Saved commands are checked before they are replayed, and every recorded state is frozen |
| Security | No known vulnerability, no deprecated or new package, no secret. The code sets styles only through the CSS object model |
| Performance | All budgets met. The start page grew by 0.9 KiB, after P12 was repaired |
| Accessibility | Automatic checks pass, also with large text in _Real life_ and in the colors of the system. Buttons with code in _Developer_ mode with large text ran out of their box (P11) until B-50, and the tests with large text now run in both modes. This is not a claim of conformance |
| Academic accuracy | 17 statements, 13 of them with a source that was read, two checked by running code only, two open for a reviewer |

## What this review cannot say

Whether students understand polymorphism better after the checkout, and whether they stop asking objects for their type. Whether learners notice that the checkout never changed when the instant transfer joined. Whether a person who uses a screen reader can follow which `pay` ran and which did not. Whether the Arabic reads naturally. Whether an instructor accepts one kind of polymorphism as the scope of a first lesson, and the advice. For that we need people.
