# Backlog

What to do next, in order. The [roadmap](../../ROADMAP.md) describes all phases. This list breaks down the next ones and keeps the things that were put off on purpose.

**Priority:** 1 = blocks the phase, 2 = belongs to the phase, 3 = useful when there is time. **Size:** S = up to a day, M = up to a week, L = longer.

Pick the first open item. If it is blocked, say why here and take the next one.

## Before phase 2

The stabilization milestone of December 20 and 21, 2026 worked on this list. Finished items stay here until the next phase report, with their result.

| ID | Item | Why | Done when | Priority, size | State |
| --- | --- | --- | --- | --- | --- |
| B-01 | Generalize the lesson schema together with the second lesson | Version 1 fits exactly one lesson ([format](../curriculum/lesson-format.md)) | Two different lessons pass one schema, and no lesson id is written into the code (`router.tsx`, `content.ts`, `LessonRail.tsx`) | 1, M | Done: schema 2, one lesson page and routes by file name ([ADR 0016](../decisions/0016-lesson-architecture.md)). Since December 21 the second lesson passes the same schema, and the header link "Learn" opens the lesson that was open last. Lesson ids remain only in the types of the dictionaries, one of the three shared places of a new lesson |
| B-02 | Make room in the script budget of the start page | 98% of the 200 KiB are used ([results](../performance/budgets-and-results.md)) | The start page needs at most 170 KiB, or the owner accepts a new budget with a reason | 1, M | Done: 158.8 KiB, checked by `pnpm budget`. 160.2 KiB with the second lesson |
| B-03 | Review by an instructor and by a bilingual reader | All texts are drafts | Both [review packages](../curriculum/review-academic.md) are signed, and the status in the lesson files is changed | 1, S for us | Open, needs people. The packages cover the lessons 2.1, 3.1, 4.1, 5.1 and 6.1 |
| B-04 | Manual accessibility checks | Automated checks find only part of the barriers | The [checklists](../accessibility/manual-checklists.md) are filled in, and serious findings are repaired | 1, M | Open, needs people |
| B-05 | First round of student research | We do not know yet whether the lesson teaches | Five sessions, one findings report | 1, M | Open, needs the owner's permission and participants |
| B-06 | Repository, first CI run, Linux reference images | Nobody has checked a run of the workflow on GitHub | All jobs are green, and the images from the manual job are reviewed and committed | 1, S | **Done on December 22, 2026,** except the manual job. With the owner's permission the history on GitHub was replaced by one commit, and all six jobs passed there. The Linux pictures had been drawn in the same pinned container on a Mac, so the manual job was not needed for them. It stays for later changes, and only the owner can start it ([first run](../deployment/github.md#the-first-run)) |
| B-07 | License and hosting | Others cannot use or see the project | The owner has decided, `LICENSE` exists, and the [hosting checklist](../deployment/hosting.md) is done | 1, S | Open, the owner decides ([options](../deployment/github.md#license)) |
| B-08 | Automatic dependency updates | Updates are done by hand | Dependabot is configured with a weekly group and respects the pinned versions in [ADR 0002](../decisions/0002-versions.md) | 2, S | Done: `.github/dependabot.yml`, valid against its schema ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)) |
| B-09 | Leave ESLint 9 | Its authors no longer support it, but the accessibility rules for JSX accept no newer version yet ([ADR 0002](../decisions/0002-versions.md)) | Either `eslint-plugin-jsx-a11y` accepts ESLint 10, or another maintained package offers the same rules. `pnpm lint` is green without the notice | 2, S | Done: ESLint 10 with `eslint-plugin-jsx-a11y-x` ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)) |

## Phase 2: core concepts

| ID | Item | Done when | Priority, size | State |
| --- | --- | --- | --- | --- |
| B-10 | Lessons 2.2 to 2.6, module 1 | Each meets the [Definition of Done](definition-of-done.md) | 2, L | Open |
| B-11 | Encapsulation with the ATM | Deposits, withdrawals, refusals and history run on a tested engine | 1, L | Built on December 21, 2026 as lesson 3.1, a draft. Deposits, withdrawals, refusals and history run on `BankEngine`, and a parity test compares it with the classes in Python and TypeScript ([report](../reviews/phase-2-encapsulation-report.md)). Waits for the reviews of B-03 |
| B-12 | Abstraction with the coffee machine | The inside can be shown and hidden | 1, L | Built on December 22, 2026 as lesson 4.1, a draft. Two machines keep one contract, the housings can be made transparent, and a program that calls a hidden step is refused. `CoffeeEngine` runs it, and a parity test compares it with the classes in Python and TypeScript ([report](../reviews/phase-2-abstraction-report.md)). Waits for the reviews of B-03 |
| B-13 | Inheritance with the vehicle family | Constructor order and overriding are visible | 1, L | Built on December 22, 2026 as lesson 5.1, a draft. Building a truck shows the constructor of `Vehicle` set its part before the one of `Truck`, and every call climbs visibly to the method that runs, also through `super`. `VehicleEngine` runs it, and a parity test compares it and the tickets of the transfer step with the classes in Python and TypeScript ([report](../reviews/phase-2-inheritance-report.md)). Waits for the reviews of B-03 |
| B-14 | Polymorphism with the checkout | Four payment methods, one call, visible dispatch | 1, L | Built on December 24 and 25, 2026 as lesson 6.1, a draft. The checkout makes one call, and each way to pay answers it with the `pay` of its own class, also when it says no. An instant transfer joins without a change in the checkout, and the picture marks the `pay` of `BankTransfer` that did not run. `PaymentEngine` runs it, and a parity test compares it and the media player of the transfer step with the classes in Python and TypeScript ([report](../reviews/phase-2-polymorphism-report.md)). Waits for the reviews of B-03 |
| B-15 | Object relationships in the assembly laboratory | Ownership and lifetime can be tried out | 1, L | **Done** on December 25, 2026 as lesson 7.1: a house that makes its rooms and a team put together from players who were there before it. Removing the house takes its rooms along, dissolving the team leaves the players ([report](../reviews/phase-2-object-relationships-report.md)) |
| B-16 | Memory visualizer | Names, references, call frames, reachability. Simplifications are labelled | 1, L | Open |
| B-17 | Java, C++, C# and JavaScript | One adapter each. Every example is compiled or run in CI. A compatibility matrix shows read-only, verified, compiled, executed, editable and traced examples | 1, L | Open |
| B-18 | Practical exercises | The learner orders, completes or repairs code without running it on our side | 1, L | Open |
| B-19 | Curriculum navigation | The left panel shows modules and lessons, and lessons link to each other | 1, M | Partly: every lesson links to the previous and the next one. Left: modules and lessons in the left panel, which five lessons now need |
| B-20 | "Explain more simply" | One sentence, for children, everyday example, animated example, beginner and advanced version | 2, M | Open |
| B-21 | French, German, Spanish, Japanese, Simplified and Traditional Chinese | Every text exists, text expansion and line breaking are tested, and the review status is shown | 2, L | Open |
| B-22 | Terminology preference | Native terms, native with English, or English with native explanation | 2, M | Open |
| B-23 | Nine more themes | AMOLED, Terminal, Midnight, Sepia, Forest, Ocean, Sakura, Cyberpunk and High Contrast pass the contrast tests | 2, M | Open |
| B-24 | Theme comfort | Live preview, scheduled switching, own accent color with contrast check | 3, M | Open |
| B-25 | Reading options | Font, line height, letter spacing, text width, color vision support, reading mode, focus mode, Zen mode, low performance, data saver, print | 2, L | Open |
| B-26 | Flashcards and spaced repetition | Cards come from the concepts. The schedule is stored on the device | 2, M | Open |
| B-27 | Questions before and after a lesson, concept mastery | Shown by concept. Learning results and engagement stay separate | 2, M | Open |
| B-28 | Local analytics adapter | Events stay on the device, are off by default and can be deleted ([design](../architecture/data-models.md#learning-events)) | 2, M | Open |
| B-29 | Glossary, references, quiz center, accessibility statement, about, privacy | Each page exists in every available language | 2, M | Open |
| B-30 | Search, command palette, breadcrumbs | Usable with the keyboard | 2, M | Open |
| B-31 | Optional onboarding | Can be skipped at any point and changed later | 3, M | Open |
| B-32 | Flexible lesson layout | Panels can be resized and folded, with the keyboard too | 3, M | Open |
| B-33 | Graded reading list for every lesson | Beginner, intermediate, advanced | 3, S | Open |
| B-34 | Figma library | Variables for both themes, the components of the [design system](../design/design-system.md#components) and tablet screens exist in the file. Useful once somebody designs there first | 3, M | Open |
| B-35 | Whole numbers in the code line of the caption | With text twice the usual size on a phone, the line breaks between words and never inside a number such as `withdraw(600)` | 3, S | **Done** on December 25, 2026: every highlighted statement, in captions, slips, the small examples and the checkout, breaks with the rules of `BreakableCode` across its colored tokens, so `account` stands above `.withdraw(600)`. A number or a name breaks only when it alone is longer than the line. Found in the [phase 2 review](../reviews/phase-2-encapsulation-review.md) |
| B-36 | Lessons 3.2 to 3.4, the rest of module 3 | Each meets the [Definition of Done](definition-of-done.md). They can build on the bank of lesson 3.1 | 2, L | Open |
| B-37 | Lessons 4.2 to 4.4, the rest of module 4 | Each meets the [Definition of Done](definition-of-done.md). Abstract classes in lesson 4.3 only make sense with subclasses, which module 5 teaches, so the instructor decides where it goes | 2, L | Open |
| B-38 | Keys that cannot be pressed | Learners understand that the keys below the bean machine show public steps and that _By hand_ presses them. A usability test shows whether they try to press the keys | 3, S | Open, found in the [review of lesson 4.1](../reviews/phase-2-abstraction-review.md) |
| B-39 | Buttons that stay in place | After a request, the buttons below the caption stay where they were, also when its sentences need more than the two lines it reserves, as after _By hand_ in lesson 4.1. Every reference picture is looked at again | 3, M | Open, found in the [review of lesson 4.1](../reviews/phase-2-abstraction-review.md) |
| B-46 | A workbench for tall pictures | On a laptop with 1440 × 900 pixels, the vehicle family, its caption and its buttons fit beside the text without scrolling the column, for example with a wider workbench in such lessons or blueprints that fold. In full screen they fit already | 2, M | Partly: the checkout of lesson 6.1 shows one row for each way to pay and fits beside the text at 1440 × 900 in every step, in both languages and modes and with both programming languages, at most 850 pixels high. The vehicle family is still taller. Found in the [review of lesson 5.1](../reviews/phase-2-inheritance-review.md) |
| B-47 | Units that stay together | In narrow cards, Firefox breaks km/h after the slash. Every unit stays on one line in every browser | 3, S | Open, found in the [review of lesson 5.1](../reviews/phase-2-inheritance-review.md) |
| B-48 | Lessons 5.2 to 5.4, the rest of module 5 | Each meets the [Definition of Done](definition-of-done.md). Lesson 5.2 can build on the constructor order of the vehicle family | 2, L | Open |
| B-49 | A state table for many objects on phones | With three or more objects, the state table shows every value on a phone 320 pixels wide without sideways scrolling, for example with one row per object, and still reads as a table for screen readers. Needed before the checkout of lesson 6.1 shows four payment methods | 2, S | Done on December 25, 2026: when the columns do not fit, every object gets a table of its own ([ADR 0020](../decisions/0020-state-table-layout.md)), tested at 320 pixels and with extra large text in three browsers. Found in the [review of lesson 5.1](../reviews/phase-2-inheritance-review.md) |
| B-50 | Code buttons with large text | In _Developer_, with text twice the usual size on a phone, buttons whose label is code stay inside their box, such as `account.withdraw(50)` in lesson 3.1, `motorcycle.accelerate()` in lesson 5.1 and `checkout(instant, 18)` in lesson 6.1, and so do the rows of the ticket tree in lesson 5.1. The tests _the page adapts_ also run in _Developer_ | 2, S | **Done** on December 25, 2026: every button whose label is code writes it with `InlineCode`, which wraps at brackets and dots and breaks a name only when it alone is longer than the button. The ticket tree gets smaller steps and puts each price below its name when it is narrower than 14 rem. The three tests run in both modes, on every page of every lesson. Found in the [review of lesson 6.1](../reviews/phase-2-polymorphism-review.md) |
| B-51 | Lessons 6.2 to 6.4, the rest of module 6 | Each meets the [Definition of Done](definition-of-done.md). Lesson 6.2 can build on the checkout, which already shows which `pay` runs while the program runs, and lesson 6.3 owes the source for overloading that lessons 5.1 and 6.1 leave open | 2, L | Open |
| B-52 | Room on the start page | The start page loads the outline of every open lesson, about 0.5 KiB each, and had 164.3 of 170 KiB of script with the sixth lesson. Loading outlines only where they are shown, or a smaller outline for the start page, keeps room for the lessons to come | 2, M | **Done** on December 25, 2026: the sessions take their outline from `outlineOf` in the catalog, so all outlines arrive in one file. The start page has 161.8 KiB of script instead of 164.3, and another outline costs it less than 0.1 KiB. A lint rule refuses an outline imported by a lesson |
| B-53 | Shorter state tables for objects of different classes | On a phone, the table of the assembly laboratory lists every field for every object, so the players show _does not apply_ twice. A table that only lists the fields an object has stays as correct and is shorter | 3, S | Open, found in the [review of lesson 7.1](../reviews/phase-2-object-relationships-review.md) |
| B-54 | One way to write lists in English | Generated lists use a comma before the last item (_Mia, Sam, and Lea_), the lesson texts do not (_Mia, Sam and Lea_). The texts and `formatList` agree on one form | 3, S | Open, found in the review of lesson 7.1 |
| B-55 | Lessons 7.2 to 7.4, the rest of module 7 | Each meets the [Definition of Done](definition-of-done.md). Lesson 7.2 can start from the assembly laboratory: parts that move from one whole to another, and shared parts | 2, L | Open |
| B-56 | Follow-up of lesson 7.1 | Reference pictures of the kitchen that the house keeps and of the laboratory in the colors of the system, circles around the letters of the players that stay whole in those colors, storyboards 20 to 23 as built, and the lesson in the manual checklists, the demo script and every list of lessons in the documents | 2, S | **Done** on December 25, 2026: R15 to R19 of the [review of lesson 7.1](../reviews/phase-2-object-relationships-review.md#found-after-the-review) |

## Phase 3: programming laboratory

| ID | Item | Done when | Priority, size |
| --- | --- | --- | --- |
| B-40 | Editor for code (Monaco) | Loaded only on its page, at most 2 MiB, with a plain text alternative for screen readers | 1, L |
| B-41 | Languages side by side | Same parts are highlighted in both | 1, M |
| B-42 | Time travel with call stack, variables and output | Works with recorded traces, which are labelled as recorded | 1, L |
| B-43 | UML drawings next to the code | Class diagram of every example, readable as a list as well | 1, L |
| B-44 | Debugging and refactoring exercises | Automatic feedback with reasons | 2, L |
| B-45 | Component catalog (Storybook) | Useful once several people work on components | 3, M |

## Put off on purpose

| Item | Reason | Comes back |
| --- | --- | --- |
| Docker and Docker Compose | A static website needs no container | With the API, phase 6 |
| TanStack Query, React Hook Form, Mock Service Worker | There is no server to talk to and no large form | Phase 6 |
| GSAP | CSS and Motion cover every movement so far | If a timeline becomes too complex for them |
| Three.js, React Three Fiber, Drei | No 3D scene yet | Phase 5 |
| React Flow | No diagram to edit yet | Phase 3 |
| Error monitoring | It would send data from visitors | Phase 9, with consent |
| Pages rendered in advance | Title, description and language links are set by script. Search engines that do not run scripts see only the English basics | Before the public launch |
| A page "Architecture of ObjectVerse" inside the app | The [text](../architecture/patterns.md) exists. The page needs the code viewer for several files | Phase 3 |
| Engineering case study | Needs results from real learners | Phase 9 |

## Finished

The [changelog](../../CHANGELOG.md) lists what is done.
