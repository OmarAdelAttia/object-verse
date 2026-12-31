# Testing strategy

Tests answer three questions here, in this order:

1. **Is what we teach true?** The animation, the state table and the code shown must tell the same story as the real language.
2. **Can a person finish the lesson,** in each language, browser and way of input?
3. **Did something change that nobody wanted?**

Why these tools were chosen is in [ADR 0012](../decisions/0012-testing.md). The numbers of the last complete run are in the [report of the stabilization](../reviews/stabilization-report.md#results).

## Commands

| Command | What runs |
| --- | --- |
| `pnpm verify` | Everything except the pictures. Run it before every merge |
| `pnpm test` | Unit and component tests. `pnpm test:watch` repeats them while you work |
| `pnpm test:coverage` | The same with coverage and its limits. The report is in `coverage/index.html` |
| `pnpm test:e2e` | Journeys in Chromium, Firefox and WebKit, against a fresh production build |
| `pnpm budget` | Download sizes and animation frames |
| `pnpm test:visual` | Comparison with the reference pictures of this computer, on a Mac with Apple silicon |
| `pnpm test:visual:linux` | The same in the Linux container of CI, with Docker, Podman or nerdctl. Add `:update` to renew the pictures |
| `pnpm docs:check`, `pnpm i18n:report` | Broken links and quotations in documents, missing translations |
| `pnpm bundle:report` | What the script files contain. It only informs |
| `pnpm exec playwright test --project=chromium -g "keyboard"` | One test in one browser. Add `--ui` to watch it |

The browsers need to be installed once, with `pnpm exec playwright install`. Port 4173 must be free, so stop `pnpm preview` first. The tests of the code examples need `python3`, the JDK 25 and the .NET SDK 10.

## Levels

| Level | Tool | Proves | Place |
| --- | --- | --- | --- |
| Rules | Vitest in Node | Cars, factory, bank, meter, coffee machines, light switch, vehicles, tickets, payments, media player, timeline, grading, themes, adapters, content | `packages/*/test` |
| Truth | Vitest with real Python and Node, and the TypeScript compiler | Every program prints exactly the output that the lesson shows. The classes of each lesson in Python and in TypeScript and the simulation give the same results. Every TypeScript program compiles, and a line that the lesson says the compiler refuses is refused | `packages/language-adapters/test`, `content/code-examples/tsconfig.json` |
| Screens | Testing Library with the whole app | Buttons, texts, focus, errors, saving | `apps/web/test` |
| Styles | Vitest with Sass and PostCSS | No rule inside a container query styles the container itself, where it would never apply | [`styles.test.ts`](../../apps/web/test/styles.test.ts) |
| Journeys | Playwright in three browsers | What a student does from start to end | `tests/e2e` |
| Limits | Playwright in Chromium | Real download sizes, no work while nothing moves | `tests/budget` |
| Appearance | Playwright screenshots | Layout, colors, focus rings, frames of the storyboards | `tests/visual` |

### The test that matters most

Each lesson has a parity test that runs the same actions in the simulation and in the classes that learners read, in every offered language: Python, TypeScript, JavaScript, Java and C#. [`parity.test.ts`](../../packages/language-adapters/test/parity.test.ts) does it for the cars, [`bank-parity.test.ts`](../../packages/language-adapters/test/bank-parity.test.ts) for the cash box and the cash machine, [`coffee-parity.test.ts`](../../packages/language-adapters/test/coffee-parity.test.ts) for the two coffee machines, [`vehicle-parity.test.ts`](../../packages/language-adapters/test/vehicle-parity.test.ts) for the vehicle family, [`payment-parity.test.ts`](../../packages/language-adapters/test/payment-parity.test.ts) for the ways to pay, [`assembly-parity.test.ts`](../../packages/language-adapters/test/assembly-parity.test.ts) for the house and the team, and [`memory-parity.test.ts`](../../packages/language-adapters/test/memory-parity.test.ts) for the labels and jars. The first two use scenarios that reach every refusal and 60 random ones with 40 actions each, the coffee, vehicle and payment tests 40 random ones with 30 actions each, and the assembly and memory tests 40 random ones with 25 actions each. The bank test also checks that the scenarios break every rule of the cash box and none of the account. The coffee test also checks that `brew` in TypeScript and JavaScript calls the steps of the picture in their order, and it asks Python, JavaScript and the TypeScript compiler how they refuse a step of the capsule machine: Python raises `AttributeError` and JavaScript throws a `TypeError` while the program runs, and the compiler reports an error before it runs. The code panel says the same. It also compares the members of each contract that a JavaScript program writes as a comment, `CoffeeMachine` and the one line of `Bulb`, with the interface of the same program in TypeScript, and the payment test does the same for both comments of `PaymentMethod`. The vehicle test compares the classes whose methods ran, in order, and which constructor set which field: in Python while the constructors run, in TypeScript and JavaScript in the code. It runs the ticket classes of every program with every fare of the lab, asks Python, JavaScript and the compiler how they refuse loading the car, and asks the compiler for the error of a constructor without `super`, whose number the lesson names. In JavaScript it runs that constructor and finds the name of the error, `ReferenceError`, in the lesson. The payment test compares the answer, the money and the class whose `pay` ran, checks which class each class extends, and tries the edge of every amount: the bill exactly, one less, and cash with less than the next note. It runs the program of the code panel in every language and compares its receipts with the simulation, and it plays every item of the media player of the transfer step. The assembly test compares after every step whether it changed something, the rooms of the house and the names of the team. Its scenarios reach every outcome, also requests that the page never offers, and the classes decide by themselves whether a player is in the team. It checks that the house offers nothing that hands out a room in any language, and it runs the program of the code panel: only the line that takes a room out fails, in Python with an `AttributeError` and in JavaScript with a `TypeError` while the program runs, and in TypeScript with error 2339 of the compiler. The memory test compares after every step which sample each name leads to and the readings of every sample. Its scenarios, the example run of the lesson, a fixed one and the random ones, reach every outcome, also requests that the page never offers. In Python the runner holds only weak references to the samples, so it compares the step in which CPython frees a sample with the step in which its jar leaves the shelf. It also reads the frame of the running `measure`, to compare where the parameter `sample` leads. TypeScript and JavaScript tell neither, so there the test compares names and readings. It runs the program of the code panel in every language, and a request through a name that leads to nothing: Python stops with `AttributeError: 'NoneType' object has no attribute 'add'`, JavaScript with `TypeError: Cannot read properties of null (reading 'add')`, and the compiler reports error 18047 for `today.add(12)` and error 2345 for `measure(backup)`. In Java, runners written in Java read the actions, and a class loader of the tests watches the lesson classes with the class-file API of the JDK ([ADR 0026](../decisions/0026-java-compact-files-and-watched-classes.md)). So the tests compare in Java, as in Python, the methods that ran and the order in which the constructors set the fields, which Java 25 allows before `super(…)`. They also compile what the code panel writes and find each refusal at the line where the panel announces it: `cannot find symbol` for the step of the capsule machine, for loading the car and for taking a room out, `balance has private access in BankAccount` for writing the balance of the account, and the error at the constructor of the bus without `super`. A request through a name that leads to nothing compiles in Java and stops the program with a `NullPointerException`. If somebody changes a rule in one place only, these tests fail.

## What is covered

### Journeys

| Journey | Test |
| --- | --- |
| Start a lesson, create objects, change them, go back and forward, solve the tasks, submit the quiz, find everything again after a reload | [`lesson.spec.ts`](../../tests/e2e/lesson.spec.ts) for the cars, [`bank.spec.ts`](../../tests/e2e/bank.spec.ts) for the bank, [`coffee.spec.ts`](../../tests/e2e/coffee.spec.ts) for the coffee machines, [`vehicles.spec.ts`](../../tests/e2e/vehicles.spec.ts) for the vehicles and [`payments.spec.ts`](../../tests/e2e/payments.spec.ts) for the checkout, [`relationships.spec.ts`](../../tests/e2e/relationships.spec.ts) for the assembly laboratory and [`memory.spec.ts`](../../tests/e2e/memory.spec.ts) for the research laboratory, each with animation and without. The journeys of the bank, the vehicles and the assembly laboratory read the code in TypeScript and then in JavaScript, and answer the quiz with the texts for JavaScript |
| Write a balance, pay in, take out, every refusal of the cash machine, a cash box below zero, the meter and its repair | `bank.spec.ts` |
| Brew on both machines, look inside, run the steps by hand, empty a tank and fill it, exchange the bulbs behind a light switch | `coffee.spec.ts` |
| Build the vehicle family, follow calls that climb to `Vehicle`, an own method and one through `super`, load a truck and fail to load the car, change the fare of the tickets and follow a call two levels up | `vehicles.spec.ts` |
| Pay in four ways, let cash and the phone wallet say no, predict, add the instant transfer and compare both transfers, read the code in both languages, play the media player and add a radio station | `payments.spec.ts` |
| The progress of one lesson leaves the other lessons as they were, and _Learn_ leads to the lesson that was open last | `bank.spec.ts`, `coffee.spec.ts`, `vehicles.spec.ts`, `payments.spec.ts`, `relationships.spec.ts`, `memory.spec.ts` |
| Every limit and refusal | `lesson.spec.ts` |
| Play and pause a recording | `lesson.spec.ts` |
| Full screen, small phone | `lesson.spec.ts` |
| Two tabs of one lesson: a change appears in the other tab, answers from both are kept, starting over clears both | [`tabs.spec.ts`](../../tests/e2e/tabs.spec.ts) |
| A removed car fades out without breaking the security policy | `lesson.spec.ts` |
| Every page of every lesson shows code and bold instead of their marks, in both languages and both modes | `lesson.spec.ts` |
| Change language, theme and programming language without losing the cars | [`preferences.spec.ts`](../../tests/e2e/preferences.spec.ts) |
| Arabic from right to left, a language that is only planned | `preferences.spec.ts` |
| Pause everything that moves, reduced and no movement | `preferences.spec.ts` |
| Slow connection, blocked storage, back and forward in the browser | `preferences.spec.ts` |
| The whole lesson with the keyboard, the bank with typed and chosen amounts, the coffee machines and the light switch, the vehicles and the tickets, the checkout and the media player, the house and the team, the labels, a measurement and the documents | [`keyboard.spec.ts`](../../tests/e2e/keyboard.spec.ts) |
| Automatic accessibility rules on every page and in states that only appear after an action, narrow windows and large text, in _Real life_ and, on the pages of the lessons, in _Developer_ | [`accessibility.spec.ts`](../../tests/e2e/accessibility.spec.ts) |
| An injected script does not run, and the host gets the same security headers | [`security.spec.ts`](../../tests/e2e/security.spec.ts) |
| The license of every library and font is part of the app | [`licenses.spec.ts`](../../tests/e2e/licenses.spec.ts) |

### Pictures

- **Sizes:** 390, 768 and 1440 pixels, also in dark Arabic, for the workshop, the bank, the coffee machines, the vehicles and the checkout. 390 and 1440 pixels, and dark Arabic on a phone, for the assembly laboratory and the research laboratory
- **States:** blueprint, changed state, refused action, quiz feedback, reduced motion, developer view, code, settings, focus rings, system colors, loading, failure. For the bank: a cash box below zero beside a refusal, a balance that cannot be written in developer mode, and the meter before and after its repair. For the coffee machines: the steps of the bean machine called from outside in developer mode, and a bulb that keeps the promise of the switch beside one that breaks it. For the vehicles: the family in developer mode, the tickets after a new fare, and both blueprints in the colors of the system. For the checkout: developer mode, the state of five ways to pay in dark Arabic on a phone 320 pixels wide, the media player, and the rows in the colors of the system. For the house and the team: developer mode in TypeScript, the kitchen that the house keeps, also in the colors of the system, and a recycled book beside a closed library. For the labels and jars: developer mode in TypeScript, a label without a jar that is asked for a reading, the waiting lab in the colors of the system, and a corrected document beside a changed copy
- **Storyboards:** five frames each of the blueprint, the assembly, the cash machine refusing a request, the bean machine brewing behind its open housing, the truck built in two parts, a call of the car that climbs to `Vehicle` and an instant transfer that pays, four of a house that is demolished and three of a team that is dissolved, four of a label that moves to a new jar, two of a reading that shows through both labels and five of a measurement with its board, and two frames each of the cash machine, the bean machine, the call of the car, the instant transfer, the demolished house and the measurement with reduced movement, at fixed times

### Not covered, because it does not exist yet

| In the brief                          | Comes with |
| ------------------------------------- | ---------- |
| Bookmark a lesson                     | Phase 6    |
| API, login, database, synchronization | Phase 6    |
| Controls of a code editor             | Phase 3    |

## Rules for tests

1. **Find things as a person does.** By role and name, not by class or test id. A control without a name cannot be tested, which is the point.
2. **Use the real app.** Routes, texts and stores are not replaced. Only the browser's storage and time are controlled.
3. **Every browser test also fails** on a script error, a blocked resource and a request to another server.
4. **Do not wait for a fixed time,** except to prove that nothing happens during it. Wait for what a person would wait for. The storyboards set the time of the animation instead.
5. **Wait for the result, not for the click.** A page has arrived when its title, its focus and its progress are there. `renderApp` and `follow` in [`renderApp.tsx`](../../apps/web/test/renderApp.tsx) take care of that. If a test fails now and then, repeat it under load until you know why.
6. **No luck.** Random sequences have a fixed start value, so a failure can be repeated.
7. **One defect, one test.** A repaired defect gets a test that fails without the repair. Check that it really does.
8. **Test what people notice,** not how the code does it.

## Coverage

| Part                | Required | Why                                       |
| ------------------- | -------- | ----------------------------------------- |
| `packages/`         | 90%      | Wrong rules teach wrong things            |
| Shared components   | 85%      | Used everywhere                           |
| Rest of the web app | 80%      | Layout is tested in real browsers instead |

The limits apply to lines, branches, functions and statements. `main.tsx` is excluded, because only a real browser can start the app. Coverage shows what was never run. It does not show that a test is any good.

## Reference pictures

They are in `tests/visual/baselines`, in one folder for each operating system and kind of processor, because each draws text and edges a little differently ([ADR 0019](../decisions/0019-reference-pictures.md)).

| Folder | Made on | Compared by |
| --- | --- | --- |
| `linux-arm64` | The Playwright image of CI, pinned by its digest | CI, and `pnpm test:visual:linux` on any computer |
| `darwin-arm64` | A Mac with Apple silicon | `pnpm test:visual` on such a Mac |

[`visual-linux.sh`](../../scripts/visual-linux.sh) takes the image from `ci.yml` and refuses to run when its jobs name two different ones, so the container and CI cannot drift apart. It sends the project into the container as an archive and gets the results back the same way, so the container sees no folder of the computer. It needs no Node.js on the computer: `bash scripts/visual-linux.sh` works as well.

**When a picture differs:**

1. Open `playwright-report/index.html`, or `playwright-report/linux/index.html` after the Linux run. It shows the expected picture, the actual one and the difference.
2. Decide whether the change was intended. If not, repair the code.
3. If yes, renew both folders with `pnpm test:visual:update` on a Mac and `pnpm test:visual:linux:update`, and look at every changed picture before you commit it.

A test stops at its first difference, so later pictures in the same test may have changed as well. Compare all files that Git marks as changed.

**Without a container runtime,** start the workflow _CI_ by hand with _create-visual-references_, and download the pictures that it offers as `linux-visual-references`.

**On a computer with an x86 processor** the container runs emulated, if the runtime can do that at all, and is slow. The manual CI run is the better way there.

## In CI

[`ci.yml`](../../.github/workflows/ci.yml) runs the same commands for each pull request and each push to `main`, `develop`, `feature/**` and `fix/**`, plus `pnpm audit`. Once a week it runs without any change, because vulnerabilities become known later. A failed browser test is repeated once, and the report with pictures and recording is kept as a download.

The comparison of pictures runs on an arm64 runner inside the Playwright image ([ADR 0019](../decisions/0019-reference-pictures.md)). The journeys in the three browsers run inside the same image on the usual runners, because it brings the browsers and the system packages that they need, so no step installs them. On December 25, 2026, installing them for WebKit from the mirrors of Ubuntu took 13 of the 15 minutes of the job, and GitHub cancelled it.

The workflow was checked with GitHub's own parser (`@actions/workflow-parser` 0.3.62), actionlint 1.7.12 and zizmor 1.33.1, last on December 26, 2026. None of them finds anything, also with the strictest rules of zizmor. actionlint does not know the prefix `$/` yet and is told to ignore it. The workflow has run on GitHub since December 21, 2026 ([first runs](../deployment/github.md#the-first-run)).

## What tests cannot tell us

| Question | Who answers it |
| --- | --- |
| Is the explanation correct and at the right level? | [Academic review](../curriculum/review-academic.md) |
| Is the Arabic natural? | [Translation review](../curriculum/review-translation-ar.md) |
| Does it work with a screen reader? | [Manual checklists](../accessibility/manual-checklists.md) |
| Do people understand objects better afterwards? | [Student tests](../research/plan.md) |
| Is it fast on a cheap phone in a lecture hall? | Measurements on real devices, see [performance](../performance/budgets-and-results.md#not-measured) |

## Later phases

- **A new lesson** gets one journey with and one without animation, a way through it with the keyboard, the automatic accessibility rules also after actions, pictures of its main states and its decisive frames, its budget, and a parity test for its classes. [Adding a lesson](../curriculum/lesson-format.md#adding-a-lesson) lists the files.
- **API and database** get tests against a real PostgreSQL, not a replacement for it.
- **Code by learners** gets tests that try to break out of the sandbox, before anybody can use it.
- **3D** gets a test that the same task can be finished in its HTML version.
