# ObjectVerse

**Learn object-oriented programming by experiment.** Build two cars from one blueprint, start one, and see what the other one does.

![Start page: one blueprint, two identical cars, and the question what Car B will do when Car A starts](tests/visual/baselines/linux-arm64/start-desktop.png)

ObjectVerse shows every event in four ways at once: as a picture, as a sentence, as a table and as code. Learners predict first, then try it, then go back in time to see why. It works in English and Arabic, with the keyboard alone, and without any movement.

> **State: version 0.7, in progress.** Seven lessons are complete: _Classes and objects_, _Encapsulation_, _Abstraction_, _Inheritance_, _Polymorphism_, _Object relationships_ and _Names and objects_. Their texts are drafts: no instructor and no translator has reviewed them yet, and the app says so. The project is not online.

## What works today

- **Seven complete lessons** of nine steps each: prediction, experiment, terms, code, time travel, a new example and a quiz with explanations. Each one links to the next
- **_Classes and objects_** with a car workshop: up to four independent cars, refusals that give a reason, and a new example with phones
- **_Encapsulation_** with a bank: a cash box whose balance anybody can write, a cash machine that checks every request before it pays out, and a prepaid meter as a new example
- **_Abstraction_** with two coffee machines: a bean machine and a capsule machine with the same buttons, housings that can be made transparent, a program that breaks when the machine changes, and a light switch with three bulbs as a new example
- **_Inheritance_** with a vehicle family: a car, a motorcycle and a truck that share what `Vehicle` writes once, calls that climb visibly through the classes, a truck built in two parts, and bus tickets as a new example
- **_Polymorphism_** with a checkout: a card, cash, a phone wallet and a bank transfer that answer one call each in their own way, also when they say no, an instant transfer that joins without a change in the checkout, and a media player as a new example
- **_Object relationships_** with an assembly laboratory: a house that makes its rooms and a team put together from players who were there before it. The rooms go with the house, and the players stay when the team goes. A book and a library are the new example
- **_Names and objects_** with a research laboratory: labels that point to jars of samples, a second label on the same jar that shows every reading, a label that moves while its jar stays, a jar that no label reaches any more, and a measurement on a board of its own. In _Developer_ the boards are the call stack and the shelf is the heap. A shared document, through a link and as a copy, is the new example
- **A timeline** in every lesson that goes back to every moment
- **Two kinds of explanation,** _Real life_ and _Developer_, and code in Python, TypeScript, JavaScript, Java and C#, chosen from a list. A lesson downloads only the code of the chosen language and lists the sources of its texts in that language
- **English and Arabic,** including the layout from right to left
- **Light and dark theme,** three text sizes, full, reduced or no animation
- **Progress** that stays on the device, without an account and without tracking

| The workshop after Car A has changed | The same moment in Arabic and dark |
| --- | --- |
| ![Car A drives at 20 kilometers per hour, Car B is marked with "No change"](tests/visual/baselines/linux-arm64/changed-state-desktop.png) | ![The workshop in Arabic, mirrored, in the dark theme](tests/visual/baselines/linux-arm64/changed-state-ar-dark-desktop.png) |

| The cash box went below zero, the cash machine refused 600 | The same moment in Arabic and dark |
| --- | --- |
| ![The cash box shows a balance of −1,100 and the rule it breaks: below zero. The cash machine refused to pay out 600: of its three checks, the first passed, the second failed, and the third was not asked](tests/visual/baselines/linux-arm64/bank-desktop.png) | ![The bank in Arabic, mirrored, in the dark theme](tests/visual/baselines/linux-arm64/bank-ar-dark-desktop.png) |

| The capsule machine refused a program that calls its steps | In Arabic and dark, the bean machine with an empty tank |
| --- | --- |
| ![Two coffee machines with transparent housings. The bean machine made a cup and has water for 2 more. The capsule machine says "No step called grind": a program called the steps of its inside, stopped at its first line, and nothing changed](tests/visual/baselines/linux-arm64/coffee-desktop.png) | ![The coffee machines in Arabic, mirrored, in the dark theme. The bean machine refuses a fourth cup because its tank is empty: grind and heat are ticked, the pump is crossed](tests/visual/baselines/linux-arm64/coffee-ar-dark-desktop.png) |

| The truck honked: its own method called the one of `Vehicle` with `super` | In Arabic and dark, loading the car found no method |
| --- | --- |
| ![The vehicle family after the truck honked. The call found honk in Truck, which first called the honk of Vehicle with super, so the truck says beep, then toot. The truck carries one of three crates, the car drives at 10 kilometers per hour](tests/visual/baselines/linux-arm64/vehicles-desktop.png) | ![The vehicle family in Arabic, mirrored, in the dark theme. The call load on the car looked in Car and in Vehicle, found the method in neither, and stopped with an error. Nothing changed](tests/visual/baselines/linux-arm64/vehicles-ar-dark-desktop.png) |

| The instant transfer paid: its own way ran, the inherited one did not | In Arabic and dark, cash says no in its own way |
| --- | --- |
| ![The checkout with five ways to pay after it asked the instant transfer to pay, without asking what it is. The receipt says that the money arrived at once. The row of the instant transfer, a kind of bank transfer, shows its own way to pay instead of the one of the bank transfer, which is crossed out and marked Did not run. The four other ways to pay show No change](tests/visual/baselines/linux-arm64/payments-desktop.png) | ![The checkout in Arabic, mirrored, in the dark theme. Cash holds only 12, less than the bill of 18, so its receipt says that the cash is not enough. Nothing changed](tests/visual/baselines/linux-arm64/payments-ar-dark-desktop.png) |

| A measurement runs on a board of its own, and the lab waits | In _Developer_ and dark, a measurement on the call stack and the heap |
| --- | --- |
| ![The research laboratory in the step Experiment. The board of the measurement lies above the board of the lab, which waits for the measurement. Its label Sample and the label Today point to jar 2, which got the reading 7. Backup points to jar 1, which holds the reading 9](tests/visual/baselines/linux-arm64/memory-desktop.png) | ![The research laboratory in Developer with TypeScript, in the dark theme. On the call stack, the frame of measure lies on the frame of the program, which waits until measure returns. sample and today refer to object #2, which got the reading 7, and backup refers to object #1. Below, the program so far with the line measure(today) marked](tests/visual/baselines/linux-arm64/memory-developer.png) |

**Not there yet:** the other lessons of modules 2 to 8, the other 12 modules, accounts, more languages, a code editor, 3D. See the [roadmap](ROADMAP.md).

## Run it

You need [Node.js](https://nodejs.org) 24 or newer and [pnpm](https://pnpm.io). No account, no key and no environment variable.

```sh
npm install --global pnpm   # only once, if pnpm is missing
pnpm install
pnpm dev
```

Open <http://localhost:5173>.

**If the first command says `EACCES` or `permission denied`,** your account may not install programs for everybody. Skip it and write `npx pnpm` instead of `pnpm`, for example `npx pnpm install` and `npx pnpm dev`.

To see the fast production version, for example for a presentation:

```sh
pnpm build
pnpm preview                # http://localhost:4173
```

## Check it

```sh
pnpm exec playwright install   # only once, downloads the test browsers
pnpm verify                    # everything except pictures, one to two minutes
pnpm test:visual               # compares pictures, on a Mac with Apple silicon
pnpm test:visual:linux         # the same in the Linux container of CI, with Docker, Podman or nerdctl
```

The tests also run the example programs of the lessons, so they need `python3`, the JDK 25 and the .NET SDK 10. Single commands are listed in the [testing strategy](docs/testing/strategy.md#commands).

## How it is built

```mermaid
flowchart LR
  action["Learner presses<br>Accelerate"] --> engine["Simulation<br>decides what happens"]
  engine --> step["One recorded step"]
  step --> picture["Picture"]
  step --> sentence["Sentence"]
  step --> table["State table"]
  step --> code["Code"]
```

One simulation decides, and every view only shows the recorded step. The views cannot contradict each other.

- React 19, TypeScript, Vite, Sass, Zustand, i18next, Motion. No server.
- The rules of the cars, the bank, the coffee machines, the vehicles, the checkout, the assembly laboratory and the research laboratory are a package without any screen code: [`packages/simulation-engine`](packages/simulation-engine/src)
- The lessons are data, not code: [`content/lessons`](content/lessons)
- Read more in the [architecture overview](docs/architecture/overview.md), in the 23 [decisions](docs/decisions/README.md), and in [how this code uses the ideas it teaches](docs/architecture/patterns.md)

## Four hard problems

| Problem | Solution |
| --- | --- |
| An animation can look right and teach something false | The same actions run in the simulation and in the classes in Python, TypeScript, JavaScript, Java and C#. Tests for the [cars](packages/language-adapters/test/parity.test.ts), the [bank](packages/language-adapters/test/bank-parity.test.ts), the [coffee machines](packages/language-adapters/test/coffee-parity.test.ts), the [vehicles](packages/language-adapters/test/vehicle-parity.test.ts), the [checkout](packages/language-adapters/test/payment-parity.test.ts), the [house and the team](packages/language-adapters/test/assembly-parity.test.ts) and the [labels and jars](packages/language-adapters/test/memory-parity.test.ts) compare every result |
| Time travel must show what really was, not a guess | Each step keeps a complete, frozen state. Saving stores only the actions and replays them ([decision](docs/decisions/0004-timeline.md)) |
| A picture excludes people who cannot see it | Every step is also a sentence, a table and a transcript. The [keyboard test](tests/e2e/keyboard.spec.ts) completes the whole first lesson and uses the bank, the coffee machines, the vehicle family, the tickets, the checkout, the media player, the house and the team, and the labels with a measurement and the shared documents without a pointer |
| Arabic runs from right to left, code from left to right | The layout follows the language, code and timeline keep their direction ([how](docs/architecture/internationalization.md)) |

## Quality, measured

On December 26, 2026, on one Mac, and the pictures also in the Linux container of CI. Details and limits are in the [report of JavaScript](docs/reviews/phase-2-javascript-report.md), the third programming language, and in the [report of the seventh lesson](docs/reviews/phase-2-names-and-objects-report.md).

|  | Result |
| --- | --- |
| Unit and component tests | 1,394, with 99.7% of all lines and 97.5% of all branches |
| Browser tests | 564 in Chromium, Firefox and WebKit, among them every page with large text in both modes |
| Pictures compared | 145 on macOS and 145 on Linux |
| Lighthouse | 100 in all four categories, in the laboratory, for the start page and the first lesson. Not measured for lessons 3.1 to 8.1, nor since JavaScript |
| Size of the first page | 258.2 KiB in English, 346.0 KiB in Arabic |
| Accessibility | Automatic checks for WCAG 2.2 AA find nothing. Tests by people are [still open](docs/accessibility/manual-checklists.md) |

## Find your way

| You are | Start with |
| --- | --- |
| an instructor | [Review package](docs/curriculum/review-academic.md), [sources of every statement](docs/curriculum/claims-and-sources.md), [curriculum](docs/curriculum/curriculum.md) |
| a developer | [Contributing](CONTRIBUTING.md), [architecture](docs/architecture/overview.md), [backlog](docs/product/backlog.md) |
| a designer | [Design system](docs/design/design-system.md), [storyboards](docs/animations/storyboards.md), [Figma file](docs/design/figma-handoff.md) |
| a presenter | [Demonstration in three minutes](docs/demo-script.md) |
| an AI assistant | [AGENTS.md](AGENTS.md), [PROGRESS.md](PROGRESS.md) |

All documents are listed in [`docs/`](docs/README.md).

## Known limits

- Nobody outside the project has tested the app. Reviews and tests with students are [prepared](docs/research/plan.md), not done.
- Progress stays in one browser. Two open tabs of it share their progress.
- The first page loads in JavaScript only. Without it, there is just a notice.
- The repository on GitHub is public, but its settings are not done yet. No rule protects `main` ([settings](docs/deployment/github.md#settings-after-the-first-push)).

## License

No license has been chosen yet, so all rights stay with the owner. Fonts, icons and libraries of others keep their own licenses, see [attribution](ATTRIBUTION.md).
