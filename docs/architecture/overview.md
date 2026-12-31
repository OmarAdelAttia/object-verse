# Architecture overview

How ObjectVerse is built, in one page. The reasons behind it are in the [decision records](../decisions/README.md). How the code shows object-oriented ideas is described in [patterns](patterns.md).

## The idea in one sentence

One simulation decides what happens, and every view only shows it.

A learner sees the same event as a picture, a sentence, a table, a program and a transcript. All five are drawn from the same recorded step, so they cannot contradict each other.

## Where it runs

```mermaid
flowchart LR
  learner(["Learner"]) --> app
  host["Static host<br>HTML, scripts, fonts, lessons"] -->|"files only"| app
  subgraph browser["Browser"]
    app["ObjectVerse"] <--> storage[("Local storage<br>preferences, progress")]
  end
  app -.->|"phase 6"| api["API with accounts"]
  api -.-> db[("PostgreSQL")]
```

Versions 0.1 and 0.2 have no server of their own. Nothing that a learner does leaves the device.

## Building blocks

```mermaid
flowchart TD
  web["apps/web<br>React interface"]
  adapters["language-adapters<br>Python, TypeScript, JavaScript, Java, C#"]
  engine["simulation-engine<br>cars, phones, bank, coffee machines, vehicles, payments, assembly, memory, time travel, sentences"]
  education["educational-content<br>lesson schema, quiz grading"]
  tokens["design-tokens<br>themes, contrast rules"]
  content["content/<br>lessons, programs, curriculum, sources"]
  web --> adapters --> engine
  web --> engine
  web --> education
  web --> tokens
  web --> content
```

An arrow means "knows about". No package knows React or the app, and the simulation knows nobody. The linter refuses an import of React or the app in a package. An import of another package fails as long as `package.json` does not list it.

| Concern | Place |
| --- | --- |
| Rules of the simulation | [`packages/simulation-engine`](../../packages/simulation-engine/src) |
| Programming languages | [`packages/language-adapters`](../../packages/language-adapters/src) |
| Shape of a lesson, grading | [`packages/educational-content`](../../packages/educational-content/src) |
| Themes, contrast | [`packages/design-tokens`](../../packages/design-tokens/src) |
| Lessons, code examples, sources | [`content/`](../../content) |
| Loading and saving | [`apps/web/src/services`](../../apps/web/src/services) |
| State of the interface, one session per lesson | [`apps/web/src/stores`](../../apps/web/src/stores) |
| The page that every lesson uses: steps, workbench, timeline | [`apps/web/src/features/learning`](../../apps/web/src/features/learning) |
| One folder for each lesson: its simulation, stage and controls | [`apps/web/src/features/lessons`](../../apps/web/src/features/lessons) |
| Cars, which the start page and the lesson _Classes and objects_ share | [`apps/web/src/features/cars`](../../apps/web/src/features/cars) |
| Movement and parts of pictures that every lesson can use | [`apps/web/src/features/visualizer`](../../apps/web/src/features/visualizer) |
| Interface texts | [`apps/web/src/locales`](../../apps/web/src/locales) |
| Headers, licenses and size report of the build | Three files beside [`vite.config.ts`](../../apps/web/vite.config.ts) |

## Layers of the web app

`domain` → `i18n` → `services` → `components` → `stores` → `hooks` → `features` → `app`

A file may import from its own layer and from the ones to its left. The list lives in [`eslint.config.js`](../../eslint.config.js), and [ADR 0005](../decisions/0005-layers.md) explains it.

A lesson folder is a `feature` with two more limits: it does not import another lesson or the `app` layer. Other features do not import a lesson. The router finds lessons by their file name. A new lesson touches only three shared places: the list of lessons of its module, the types of the dictionaries and the reset in the test setup ([ADR 0016](../decisions/0016-lesson-architecture.md), [adding a lesson](../curriculum/lesson-format.md#adding-a-lesson)).

## What happens after one click

```mermaid
sequenceDiagram
  actor Learner
  participant Deck as CarControls
  participant Session as useCarSession
  participant Timeline
  participant Engine as CarFactoryEngine
  participant Views as Picture, sentence, table, code, transcript
  participant Repository as ProgressRepository
  Learner->>Deck: presses "Accelerate"
  Deck->>Session: run({ type: "accelerate", carId: "car-1" })
  Session->>Timeline: dispatch(command)
  Timeline->>Engine: execute(state, command)
  Engine-->>Timeline: new state and outcome
  Timeline-->>Session: new timeline
  Session-->>Views: the same step for all of them
  Session->>Repository: save(commands, position, answers)
  Repository-->>Session: a change in another tab
```

1. The engine builds a `Car` from the recorded state and calls the method on it. The car accepts or refuses.
2. The outcome names the car and exactly the fields that changed. A refusal names the reason.
3. The views draw the step. The animation starts after the state exists and never decides anything.
4. The repository stores the commands and not the pictures. Running them again rebuilds every state.
5. Another tab of the same lesson hears of the change, merges it with what it knows and shows the result ([ADR 0017](../decisions/0017-merging-progress.md)).

The bank of the lesson _Encapsulation_ takes the same path with its own parts: `BankControls`, `useBankSession` and `BankEngine`, and so do the coffee machines of the lesson _Abstraction_ with `CoffeeControls`, `useCoffeeSession` and `CoffeeEngine`, the vehicle family of the lesson _Inheritance_ with `VehicleControls`, `useVehicleSession` and `VehicleEngine`, the checkout of the lesson _Polymorphism_ with `CheckoutControls`, `usePaymentSession` and `PaymentEngine`, the assembly laboratory of the lesson _Object relationships_ with `AssemblyControls`, `useAssemblySession` and `AssemblyEngine`, and the research laboratory of the lesson _Names and objects_ with `MemoryControls`, `useMemorySession` and `MemoryEngine`. The timeline, the repository and the views of the lesson page are shared. The arrows from names to objects come from [`ArrowLayer`](../../apps/web/src/features/visualizer/ArrowLayer.tsx), which any picture can use: the engine knows nothing of places, and the layer measures where the marked parts stand after each layout ([ADR 0021](../decisions/0021-arrows-measured-from-the-page.md)). Making the housings transparent is a choice of the view, not an action: it lives in a store of its own, [`housing.ts`](../../apps/web/src/features/lessons/abstraction/housing.ts), and never reaches the timeline.

## How a page is loaded

| Step | What happens | File |
| --- | --- | --- |
| 1 | A small script sets the saved theme before the first paint | [`index.html`](../../apps/web/index.html) |
| 2 | The router reads the language from the address and loads its dictionary | [`router.tsx`](../../apps/web/src/app/router.tsx) |
| 3 | The page and its content are downloaded together, each as a file of its own. A lesson also brings its own dictionary | [`content.ts`](../../apps/web/src/services/content.ts) |
| 4 | A lesson brings its classes and programs in the chosen programming language only, as one small file, while its page arrives. Another language comes when the learner chooses it, and until then the lesson shows the language before, its code and the texts about it ([ADR 0022](../decisions/0022-programming-languages.md)) | [`examples.ts`](../../apps/web/src/features/lessons/classes-and-objects/examples.ts) of each lesson, [`createCodeExamples.ts`](../../apps/web/src/features/code/createCodeExamples.ts), [`shownCode.ts`](../../apps/web/src/features/code/shownCode.ts), [`codeExamples.ts`](../../apps/web/codeExamples.ts) beside the Vite configuration, which makes the file of each lesson and language |
| 5 | Only the lesson _Classes and objects_ brings the animation library. The bank, the coffee machines, the vehicle family, the checkout, the assembly laboratory and the research laboratory move with CSS keyframes, and the start page moves its car with a spring of our own ([ADR 0015](../decisions/0015-animation.md)) | [`MotionProvider.tsx`](../../apps/web/src/features/visualizer/MotionProvider.tsx), [`CashMachine.module.scss`](../../apps/web/src/features/lessons/encapsulation/CashMachine.module.scss), [`CoffeeMachine.module.scss`](../../apps/web/src/features/lessons/abstraction/CoffeeMachine.module.scss), [`VehicleStage.module.scss`](../../apps/web/src/features/lessons/inheritance/VehicleStage.module.scss), [`CheckoutStage.module.scss`](../../apps/web/src/features/lessons/polymorphism/CheckoutStage.module.scss), [`MemoryStage.module.scss`](../../apps/web/src/features/lessons/names-and-objects/MemoryStage.module.scss), [`spring.ts`](../../apps/web/src/features/visualizer/spring.ts) |

On a slow connection the logo stands in for the first page, and a click that takes longer than 0.4 seconds is answered with "Loading the page…".

A visitor who reads Arabic never downloads English lessons, and nobody downloads a lesson on the start page. A learner of Python never downloads the code of TypeScript, JavaScript, Java or C#.

## When something fails

| What fails | What the learner sees |
| --- | --- |
| A page cannot be downloaded | A message inside the normal frame and a button to load it again |
| The dictionary cannot be loaded | A message in English and Arabic that needs no dictionary |
| The code of a newly chosen programming language cannot be loaded | The lesson goes on in the language before, and a note under the list of languages says so, with a button that tries again. While no language has arrived, the note stands in the place of the code |
| The address or the step does not exist | "Page not found", with the navigation |
| The browser does not store anything | The lesson works and says that the progress will be lost |
| Saved data is damaged | The damaged part is dropped, and the rest is used |
| Scripts are switched off | A note in both languages |

Each of these cases has a test, except the last one, which was checked by hand.

## Security

There is no server, no login and no secret so far. What is left to protect is the page itself and the data on the device.

| Risk | Protection | Proof |
| --- | --- | --- |
| Foreign scripts run in the page | Content security policy: files from the same address only, one inline script allowed by its hash, and inline styles only for an empty style element that the animation library creates | The journeys run under the policy and fail if something is blocked. [`security.spec.ts`](../../tests/e2e/security.spec.ts) injects a script and checks that it does not run |
| Lesson texts inject markup | [`RichText`](../../apps/web/src/components/RichText.tsx) knows two marks and treats everything else as text. The project never sets HTML directly | `components.test.tsx` |
| Other websites embed the page to steal clicks | `frame-ancestors 'none'` | `security.spec.ts` compares the headers of the preview with those for the host |
| Saved data was changed by somebody else | Every field is checked when it is read. Commands are compared with the list of known commands and are never run as code | `storage.test.ts` |
| A dependency is malicious or has a known gap | Fixed versions in the lockfile, no install scripts, no version younger than a day, no version with weaker proof of origin than the one before, weekly audit, actions pinned to a commit and the test image to a digest ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)) | `pnpm audit`, [`ci.yml`](../../.github/workflows/ci.yml), [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml) |
| Learner code does harm | Learner code is not executed ([ADR 0011](../decisions/0011-no-code-execution.md)) | – |
| Data leaks to others | No request goes to another server, and there are no cookies and no analytics | Every browser test fails on a foreign request |

The headers come from one place, [`responseHeaders.ts`](../../apps/web/responseHeaders.ts).

**Not covered yet:** Passwords, roles, sessions, rate limits and upload checks belong to the API in phase 6. Strict Transport Security has to be switched on at the host ([hosting](../deployment/hosting.md)). Nobody outside the project has tested the security.

## Configurations

|  | Development | Testing | Staging | Production |
| --- | --- | --- | --- | --- |
| Start | `pnpm dev` | `pnpm test`, `pnpm test:e2e` | `pnpm build`, then upload | `pnpm build`, then upload |
| Address | `localhost:5173` | `localhost:4173` | Not chosen yet | Not chosen yet |
| Code | Single files, reloads by itself | Production build | Production build | Production build |
| Security headers | No | Yes | Yes | Yes |
| Data | Local storage of your browser | Empty browser for each test | Local storage | Local storage |
| Visible to search engines | – | – | No, the host has to forbid it | Yes |

Staging and production get the same files, so what was checked is what goes online.

The app reads **no environment variables** and has no credentials, so there is no template for them either. Only the test tools read `CI`, which every CI service sets. The first variable of the app comes with the API. These rules apply from then on:

- `.env.example` lists every name with a description and without a value. Files with real values are ignored by Git already.
- Only names that start with `VITE_` reach the browser. Everything in them is public. Credentials stay on the server.
- A missing variable stops the start with a clear message.

## Names from the brief

The brief suggests ten abstractions and asks to create them only where they solve a concrete problem.

| Suggested | What we have | Why |
| --- | --- | --- |
| `SimulationEngine` | Interface with eight implementations | Cars, phones, the bank, the coffee machines, the vehicle family, the checkout, the assembly laboratory and the research laboratory share time travel |
| `LanguageAdapter` | Interface with five implementations: Python, TypeScript, JavaScript, Java and C# | C++ follows in phase 2 |
| `ProgressRepository` | Interface with one implementation, and another one in the tests | The API follows in phase 6 |
| `AssessmentEngine` | The function `gradeQuiz` | Grading has one rule |
| `LessonRepository`, `CodeExampleProvider` | The function `loadLesson`, and `createCodeExamples` for the code of each lesson | Content comes from one place, and code in the chosen language only |
| `SimulationRenderer` | React components that receive a step | React already is the common interface |
| `AnimationController` | `Timeline` for the position, `usePlayback` for the pace | Both are small and separate |
| `ThemeProvider` | An attribute on `<html>` and CSS variables | No component has to know the theme |
| `TranslationProvider` | `I18nextProvider` from the library | Already exists |

## Where to change something

| I want to | Start here |
| --- | --- |
| change a lesson text | `content/lessons/<lesson>/en.json` and `ar.json` |
| change a text of the interface | `apps/web/src/locales/en/ui.json` and `ar/ui.json` |
| change a word in the pictures of one lesson | `apps/web/src/locales/en/<lesson>.json` and `ar/<lesson>.json` |
| add a lesson | [Lesson format](../curriculum/lesson-format.md#adding-a-lesson) |
| give the car a new action | `car.ts`, then `car-factory.ts`. Types and tests lead to the adapters, the example programs and the texts |
| give the bank a new action | `bank.ts`, then `bank-code.ts` and `bank-narration.ts`. The parity test of the bank leads to the example programs |
| give the coffee machines a new button or step | `coffee.ts`, then `coffee-code.ts` and `coffee-narration.ts`. The parity test of the coffee machines leads to the example programs |
| give the vehicle family a new method | `vehicles.ts` (`OWN_METHODS`, `EXTENDS_BASE`), then `vehicle-code.ts` and `vehicle-narration.ts`. The parity test of the vehicles leads to the example programs, and `familyPicture.ts` places the new parts on the beats |
| give the checkout a new way to pay | `payments.ts` (`PAYMENT_OBJECTS`, `PAYMENT_CLASS_OF`, `PAYMENT_BASE_OF`, `PAYMENT_ANSWERS`, `STARTING_MONEY`), then `payment-code.ts` and `payment-narration.ts`. The parity test of the payments leads to the example programs, and the texts of the new kind go into `locales/<language>/polymorphism.json` |
| add a programming language | One adapter in `packages/language-adapters`, the same programs in `content/code-examples`, one line in the `examples.ts` of every lesson, which the type checker asks for, and its variant of every text that has variants ([ADR 0022](../decisions/0022-programming-languages.md), [what each language offers](../curriculum/language-compatibility.md)). Where the language lacks a word that a lesson teaches, its variant says what stands in for it ([ADR 0023](../decisions/0023-javascript-stand-ins.md)) |
| add a theme | [Design system](../design/design-system.md#adding-a-theme) |
| switch on a planned language | [Internationalization](internationalization.md#switching-on-a-language) |
| add a page | `router.tsx`, a folder in `features`, and the list of pages in `accessibility.spec.ts` |

## What comes next

Phase 6 adds an API with Python and PostgreSQL in `apps/api`. The rules of the simulation stay in the browser. The API stores commands and answers, and [data models](data-models.md) describes the plan.
