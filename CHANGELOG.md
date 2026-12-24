# Changelog

What changes for learners, instructors and developers. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org).

## 0.5.0 – not published yet

Started on December 25, 2026, with a state table for many objects on phones, which the checkout of the lesson _Polymorphism_ needs. A date follows when the version goes online.

### For learners

- When the objects do not fit side by side, the state table gives every object a table of its own, one below the other, instead of cutting off the last column. Three vehicles on a phone show every value without scrolling sideways. Where the columns fit, as two objects mostly do, nothing changes

### For developers

- `StateTable` measures whether its columns fit, before the browser shows them and whenever the room or the table changes size, and otherwise shows one table per object with the name of the object as its caption ([ADR 0020](docs/decisions/0020-state-table-layout.md)). Only the empty space after the last value may be cut off. It adds 0.4 KiB of script to the start page
- Browser tests at 320 pixels and with extra large text measure the area of the state table itself, in English and Arabic, with three vehicles and with four cars, and automatic accessibility checks cover the tables of single objects. The keyboard test of a state table that scrolls was replaced, because nothing has to be scrolled any more
- Reference pictures: the vehicles on a phone changed, and the state of three vehicles in dark Arabic on a phone 320 pixels wide is new: 91 for each platform

## 0.4.0 – not published yet

Started on December 22, 2026, with the lesson _Inheritance_, and finished on December 24, when it reached `main`. A date follows when the version goes online.

### For learners

- Lesson _Inheritance_ in nine steps and about 20 minutes: a vehicle family, shared behavior, prediction, experiment, terms, code, time travel, a new example with bus tickets, quiz
- A car, a motorcycle and a truck share everything that `Vehicle` writes once. Building a truck shows one object built in two parts: `Vehicle` sets the wheels and the speed, then `Truck` adds its cargo bed
- Every call climbs visibly from the class of the object until it finds the method. The car finds its horn in `Vehicle`, the motorcycle's own _Accelerate_ replaces the inherited one, and the horn of the truck first calls the one of `Vehicle` with `super`, then adds its own. _Load_ fails on the car, because methods pass down and never sideways
- Bus tickets in four classes. A new fare in `Ticket` changes three of the four prices, and the price of a student ticket climbs two levels
- Seven terms, where the comparison with vehicles stops being true, when inheritance is worth it, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic
- Answers that name code show it as code. Three answers of the bank quiz showed their backticks, such as `` `_balance` in Python ``

### For instructors

- Lesson 5.1 in the [review package](docs/curriculum/review-academic.md), with eleven questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with 15 new terms and four more uncertain points
- [Claims and sources](docs/curriculum/claims-and-sources.md#lesson-51-inheritance) of lesson 5.1: 22 statements, 19 of them with the passage that was read, three open for a reviewer, and six simplifications made on purpose
- The vehicle family as an [analogy](docs/curriculum/analogies.md), and where it stops being true
- The texts of the lessons _Classes and objects_, _Encapsulation_ and _Abstraction_ did not change

### For developers

- `VehicleEngine`, the vehicle family and the bus tickets (`priceCall`) in `packages/simulation-engine`, with code and sentences for every call
- The state table can name a field that an object does not have (`isAbsent`), in italics
- The number format of the lessons moved from lesson 4.1 to `apps/web/src/i18n/numbers.ts`, so that every lesson can share it
- A parity test of the vehicles: 40 random scenarios of 30 actions each in Python, in TypeScript and in the simulation, including the order of the constructors, the ticket classes of the transfer step, and the compiler error TS2377 that the pitfall names, asked from the TypeScript compiler itself
- Reference pictures of the vehicles, the tickets, five frames each of a truck being built and of a call that climbs, two frames of that call with reduced movement, and the blueprints with replaced colors in Firefox: 90 for each platform
- `pnpm budget` also checks the fourth lesson
- Automatic accessibility checks in states of the vehicle family that only appear after an action. The keyboard test uses the vehicle family and the tickets without a pointer
- All journeys choose quiz answers by the words that the page shows, with `plain()`
- [What the fourth lesson taught](docs/curriculum/lesson-format.md#what-the-fourth-lesson-taught): 14 traps for the next lesson
- Lighthouse 13.9.1 is refused like 13.9.0, and nothing overrides the rule ([measurements](docs/performance/budgets-and-results.md#lighthouse))

## 0.3.0 – not published yet

Started on December 21, 2026, after the first commit, with the lesson _Abstraction_, and finished on December 22. A date follows when the version goes online.

### For learners

- Lesson _Abstraction_ in nine steps and about 20 minutes: two machines, a look inside, prediction, experiment, terms, code, time travel, a new example with a light switch, quiz
- Two coffee machines with the same buttons, a bean machine and a capsule machine. Both keep one contract: _Brew_ gives a cup or says no when the tank is empty, and _Fill_ fills the tank. _See inside_ makes both housings transparent and shows that each machine runs other steps
- _By hand_ runs the steps of the bean machine from outside. On the capsule machine the same program stops at its first line, because that machine has no step called grind, and nothing changes
- A light switch with three bulbs. A new bulb changes nothing for the person at the switch, until a smart bulb breaks its promise
- Seven terms, where the comparison with coffee machines stops being true, when an abstraction is worth it, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic
- With reduced movement, the lamps of the cash machine stay empty until their turn, as those of the coffee machines do. Before, a dimmed result showed early
- With text twice the usual size on a phone, long words in headings break instead of running out of the page, and the buttons above code move to a new line

### For instructors

- Lesson 4.1 in the [review package](docs/curriculum/review-academic.md), with eleven questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with its new terms and four more uncertain points
- [Claims and sources](docs/curriculum/claims-and-sources.md#lesson-41-abstraction) of lesson 4.1: 17 statements, each with what was read, two of them open for a reviewer
- The coffee machines as an [analogy](docs/curriculum/analogies.md), and where they stop being true
- The texts of the lessons _Classes and objects_ and _Encapsulation_ did not change

### For developers

- `CoffeeEngine`, the coffee machines and the light switch in `packages/simulation-engine`, with code and sentences for every step
- A call of a step that an object does not have is a statement of its own (`isMissing`). Each adapter says how its language refuses it: Python while the program runs, TypeScript before
- A parity test of the coffee machines: both classes in Python, in TypeScript and in the simulation, with the same requests. It also asks Python and the TypeScript compiler how they refuse a step of the capsule machine
- Reference pictures of the coffee machines, the light switch and five frames of the bean machine, and two frames each of the cash machine and the bean machine with reduced movement: 70 for each platform
- `pnpm budget` also checks the third lesson
- Automatic accessibility checks in states of the coffee machines that only appear after an action. The keyboard test uses the coffee machines and the light switch without a pointer
- [What the third lesson taught](docs/curriculum/lesson-format.md#what-the-third-lesson-taught): eight traps for the next lesson
- CI also runs on every push to `develop`, `feature/**` and `fix/**`, so a branch is checked before it is merged, also without a pull request
- Dependabot ignores TypeScript 6.1 and later until `typescript-eslint` accepts it ([ADR 0018](docs/decisions/0018-versions-and-supply-chain.md))
- The test of a slow connection holds the scripts of the lesson until the loading notice was seen. WebKit on GitHub's runner had missed the notice twice in one run
- Component tests give a page four seconds to arrive instead of one. The first page of a test file also loads its modules, and a runner of GitHub needed more than a second for that
- The history on GitHub starts with one commit that follows Conventional Commits, under the owner's name. The two commits of the first push are kept as the tag `backup/first-push-2026-12-21`, and the [first runs of CI](docs/deployment/github.md#the-first-run) are recorded

## 0.2.0 – not published yet

Started on December 20, 2026, with the stabilization milestone. The lesson _Encapsulation_ followed on December 21. A date follows when the version goes online.

### For learners

- Lesson _Encapsulation_ in nine steps and about 20 minutes: two places for money, writing directly, prediction, experiment, terms, code, time travel, a new example with a prepaid meter, quiz
- A bank with two objects that start alike. Anybody can write the balance of the cash box. The cash machine has no setter and checks every request: above 0, at most 500 at once, covered by the balance. A refused request shows which check failed
- The cash box names each rule that it breaks: below zero, or a balance that its list of changes does not add up to
- A prepaid meter with one careless method. Each of four answers to "how would you repair it?" changes the meter, so the learner can try the repair
- Eight terms, where the comparison with a bank stops being true, seven quiz questions with an explanation for every answer and three interview questions, in English and Arabic
- Every lesson links to the next and to the previous one. _Learn_ in the header opens the lesson that was open last
- Two open tabs of a lesson share their progress. Neither loses what the other did
- The start page loads 17% less script than in 0.1.0

### For instructors

- Lesson 3.1 in the [review package](docs/curriculum/review-academic.md), with ten questions, and in the [translation review](docs/curriculum/review-translation-ar.md), with its new terms
- [Claims and sources](docs/curriculum/claims-and-sources.md) of lesson 3.1: 18 statements, each with what was read, three of them open for a reviewer
- The bank as an [analogy](docs/curriculum/analogies.md), and where it stops being true
- The texts of the lesson _Classes and objects_ did not change

### For developers

- One lesson page for every lesson. A lesson is a folder in `features/lessons` that hands six parts to it ([ADR 0016](docs/decisions/0016-lesson-architecture.md)). The bank is the first lesson that was built on it
- `BankAccount`, `BankEngine` and the prepaid meter in `packages/simulation-engine`, with code and sentences for every step, like the cars
- A parity test of the bank: the cash box and the account in Python, in TypeScript and in the simulation, with the same requests. It also runs the program that writes a balance, in Python, and asks the TypeScript compiler about it
- The TypeScript examples of every lesson are checked by the compiler (`content/code-examples/tsconfig.json`, part of `pnpm typecheck`)
- Reference pictures of the bank, the meter and five frames of the cash machine: 54 for each platform
- `pnpm budget` checks each lesson after the start page
- Automatic accessibility checks in states of the bank that only appear after an action. The keyboard test uses the bank without a pointer
- [What the second lesson taught](docs/curriculum/lesson-format.md#what-the-second-lesson-taught): six traps for the next lesson
- A spring and a frame loop of our own on the start page. Motion comes only with the lesson _Classes and objects_ ([ADR 0015](docs/decisions/0015-animation.md))
- Progress format 2 with counted changes, merged between tabs. Format 1 is converted ([ADR 0017](docs/decisions/0017-merging-progress.md))
- ESLint 10, the newest compatible versions of all tools, and a day of waiting before a new package version is installed ([ADR 0018](docs/decisions/0018-versions-and-supply-chain.md))
- Reference pictures for Linux on arm64, drawn in the pinned image of CI, and `pnpm test:visual:linux` ([ADR 0019](docs/decisions/0019-reference-pictures.md))
- CI: actions and image pinned, values passed through the environment, the visual job on an arm64 runner
- Templates for issues and pull requests, Dependabot, line ends for Git, and a [guide for the first push](docs/deployment/github.md)
- A Git repository with the branches `main` and `develop`. Its hooks refuse a commit message without a type and staged files that fail the linters. The ignore rules also cover Python environments, caches of tools and temporary files
- Report and review of the [stabilization milestone](docs/reviews/stabilization-report.md) ([review](docs/reviews/stabilization-review.md)) and of the [lesson _Encapsulation_](docs/reviews/phase-2-encapsulation-report.md) ([review](docs/reviews/phase-2-encapsulation-review.md))

### Repaired

- Two tabs of one lesson overwrote each other's progress
- When the animation features of Motion failed to download, the cars of the lesson stayed invisible
- The security policy blocked the empty style element that Motion adds while a car leaves the stage

## 0.1.0 – not published yet

The first lesson, built on December 19 and 20, 2026. A date follows when the version goes online.

### For learners

- Lesson _Classes and objects_ in nine steps: blueprint, building, prediction, experiment, terms, code, time travel, phones, quiz
- Workshop with up to four cars: build, start, switch off, accelerate, brake, refuel, paint, remove. Refused actions give a reason
- Time travel with play, pause, single steps, speed, timeline and transcript
- _Real life_ mode without programming terms, and _Developer_ mode with identity and code
- Example programs in Python and TypeScript that follow every action
- Two transfer questions, six quiz questions with an explanation for every answer, three interview questions
- English and Arabic, from right to left
- Light and dark theme, three text sizes, full, reduced or no animation
- Progress is saved on the device and can be deleted
- Start page with a first experiment, and a roadmap of all 19 modules

### For instructors

- [Review package](docs/curriculum/review-academic.md), [sources of every statement](docs/curriculum/claims-and-sources.md), [rubrics](docs/curriculum/rubrics.md) and [curriculum](docs/curriculum/curriculum.md)

### For developers

- Simulation engine without a framework, time travel with snapshots, adapters for programming languages
- Tests that run the shown programs and compare them with the simulation
- Tests in three browsers, accessibility scans, comparison of pictures, budgets for downloads and frames
- Workflow for GitHub Actions, checks before each commit
- Headers for security and caching, and the licenses of all libraries and fonts, in every build

### Known limits

See the [report of phase 1](docs/reviews/phase-1-report.md#known-limits).
