# The architecture of ObjectVerse

ObjectVerse teaches object-oriented programming, and it is built with the ideas it teaches. This page shows where. Every quotation is real code from this repository. `pnpm docs:check` fails if one of them no longer matches its file.

It is written for students who know classes and objects and want to see what the larger ideas look like outside a textbook.

| Idea | Where to look |
| --- | --- |
| [Encapsulation](#encapsulation) | `Car`, `BankAccount` |
| [Abstraction](#abstraction) | `SimulationEngine`, `CoffeeMachine` |
| [Composition](#composition-instead-of-inheritance) | `Timeline`, `LessonDriver` |
| [Dependency injection](#dependency-injection) | `createLessonSession` |
| [Command](#command) | `FactoryCommand` |
| [Memento](#memento) | `Car.snapshot`, `BankAccount.snapshot`, `Timeline` |
| [Strategy](#strategy) | Eight engines, one timeline |
| [Observer](#observer) | The lesson store |
| [Adapter](#adapter) | `JsonStorage`, `LanguageAdapter` |
| [Factory](#factory) | `Car.restore`, `BankAccount.restore`, `JsonStorage.forBrowser` |
| [SOLID](#solid) | Five short examples |
| [Clean Architecture](#clean-architecture) | The direction of the imports |
| [Tests](#tests), [accessibility](#accessibility), [languages](#languages) | What the structure makes easy |

## Encapsulation

A car protects its own rules. Its state is private, and the only way to change it is a method that checks the rules first. From [`car.ts`](../../packages/simulation-engine/src/car.ts):

```ts packages/simulation-engine/src/car.ts
  accelerate(): CarResponse {
    if (!this.#engineOn) return refuse('engine-off');
    if (this.#fuel < CAR_RULES.fuelPerAcceleration) return refuse('fuel-empty');
    if (this.#speed >= CAR_RULES.maxSpeed) return refuse('max-speed');
    this.#speed = Math.min(this.#speed + CAR_RULES.speedStep, CAR_RULES.maxSpeed);
    this.#fuel -= CAR_RULES.fuelPerAcceleration;
    return ACCEPTED;
  }
```

**What it gives us:** No part of the app can make a car drive faster than allowed, or with an empty tank. A test tries 100 random sequences of 60 actions and checks every state.

**Notice:** The method returns a reason instead of throwing an error. A refused action is a normal event in this lesson, and the learner has to read why.

**The second lesson is about this idea.** An account keeps its balance and its history private, and it checks every request before it changes them. From [`bank.ts`](../../packages/simulation-engine/src/bank.ts):

```ts packages/simulation-engine/src/bank.ts
  withdraw(amount: number): BankResponse {
    if (!isValidAmount(amount)) return refuse('invalid-amount');
    if (amount > BANK_RULES.withdrawalLimit) return refuse('over-limit');
    if (amount > this.#balance) return refuse('insufficient');
    this.#apply(-amount);
    return ACCEPTED;
  }
```

The balance has a getter and no setter. The lesson puts the account beside a cash box whose fields any code can change. A test checks that a learner can break both rules of the box and neither rule of the account.

## Abstraction

Time travel does not need to know what a car is. It needs something that has a first state and can answer the question "what comes next?". From [`engine.ts`](../../packages/simulation-engine/src/engine.ts):

```ts packages/simulation-engine/src/engine.ts
export interface SimulationEngine<State, Command, Outcome> {
  readonly initialState: State;
  execute(state: State, command: Command): Transition<State, Outcome>;
}
```

**What it gives us:** Cars, phones, the bank, the coffee machines, the vehicle family, the checkout, the assembly laboratory and the research laboratory use the same timeline, and so the same time travel, saving and merging of tabs.

**The third lesson is about this idea.** Two coffee machines keep one contract and work differently inside, and a program that uses only the contract works with both. From the class of the lesson, [`coffee.ts`](../../content/code-examples/abstraction/typescript/coffee.ts):

```ts content/code-examples/abstraction/typescript/coffee.ts
export interface CoffeeMachine {
  readonly water: number;
  brew(): boolean;
  fill(): void;
}
```

The bean machine shows its steps, and the capsule machine keeps them private. A program that calls the steps of the bean machine itself works there and stops at its first line on the capsule machine. A parity test checks that both classes behave like the animation.

## Composition instead of inheritance

`Timeline` is not a kind of engine, and it does not inherit from one. It _has_ an engine. From [`timeline.ts`](../../packages/simulation-engine/src/timeline.ts):

```ts packages/simulation-engine/src/timeline.ts
export class Timeline<State, Command, Outcome> {
  readonly #engine: SimulationEngine<State, Command, Outcome>;
  readonly steps: readonly TimelineStep<State, Command, Outcome>[];
  readonly cursor: number;
```

The interface is composed in the same way: the workshop puts together a stage, a caption, controls, a timeline and tabs. The code of the app has no `extends` between classes, apart from the example programs of the fourth lesson, which teach it.

**Where inheritance is right.** The browser tests have one family of classes. A driver of a lesson opens its steps, presses buttons and reads the caption. The drivers of the bank, the coffee machines, the vehicles, the checkout, the assembly laboratory and the research laboratory are kinds of it: each one can do everything that a driver of a lesson does and only adds the buttons of its own lesson. From [`app.ts`](../../tests/support/app.ts):

```ts tests/support/app.ts
export class VehicleDriver extends LessonDriver {
  readonly #blueprint: string;

  constructor(page: Page, locale: keyof typeof VEHICLE_TEXTS = 'en') {
    super(page, VEHICLE_LESSON, VEHICLE_TEXTS[locale].workbench);
    this.#blueprint = VEHICLE_TEXTS[locale].blueprint;
  }
```

A test that expects a driver of a lesson works with each of them. That is the test for inheritance that the [fourth lesson](../curriculum/curriculum.md#module-5-inheritance) teaches: a truck is a vehicle and works wherever a vehicle is expected, while a garage only has vehicles. `Timeline` is no engine for the same reason, so it has one.

## Dependency injection

A lesson needs a place to save progress. It does not create that place. It receives it, together with the simulation of the lesson. From [`createLessonSession.ts`](../../apps/web/src/stores/createLessonSession.ts):

```ts apps/web/src/stores/createLessonSession.ts
export function createLessonSession<State, Command, Outcome>(
  simulation: LessonSimulation<State, Command, Outcome>,
  repository: ProgressRepository = progressRepository,
) {
```

The app and the tests pass different things into the same function. From the [car lesson](../../apps/web/src/features/lessons/classes-and-objects/session.ts) and its [test](../../apps/web/test/lessonSession.test.ts):

```ts apps/web/src/features/lessons/classes-and-objects/session.ts
export const useCarSession = createLessonSession(carSimulation);
```

```ts apps/web/test/lessonSession.test.ts
const repository = new MemoryRepository();
const session = createLessonSession(carSimulation, repository);
```

**What it gives us:** The tests can pretend that the storage is full without touching a browser. Every lesson gets the same session with its own simulation ([ADR 0016](../decisions/0016-lesson-architecture.md)). Phase 6 can pass a repository that talks to a server.

**Notice:** No framework is involved. Dependency injection is an argument.

## Command

A button does not change a car. It describes what should happen, as a value. From [`car-factory.ts`](../../packages/simulation-engine/src/car-factory.ts):

```ts packages/simulation-engine/src/car-factory.ts
export type FactoryCommand =
  | { readonly type: 'manufacture'; readonly color?: PaintColor }
  | { readonly type: CarOperation; readonly carId: CarId }
  | { readonly type: 'repaint'; readonly carId: CarId; readonly color: PaintColor }
  | { readonly type: 'remove'; readonly carId: CarId };
```

**What it gives us:** An action that is a value can be stored, sent, listed and repeated. The saved progress is a list of commands. The transcript is the same list in words, and the _Code_ tab is the same list in Python.

**Difference from the textbook:** In the classic pattern a command is an object with an `execute` method. Here it is plain data, and the engine executes it. Plain data can be saved as JSON.

## Memento

To go back in time, the timeline keeps what each state looked like. A car hands out a picture of itself that nobody can change. From [`car.ts`](../../packages/simulation-engine/src/car.ts):

```ts packages/simulation-engine/src/car.ts
  snapshot(): CarSnapshot {
    return Object.freeze({
      id: this.id,
      serial: this.serial,
      color: this.#color,
      engineOn: this.#engineOn,
      speed: this.#speed,
      fuel: this.#fuel,
    });
  }
```

The timeline keeps these pictures and never looks inside them. Going back only moves a position. From [`timeline.ts`](../../packages/simulation-engine/src/timeline.ts):

```ts packages/simulation-engine/src/timeline.ts
  seek(index: number): Timeline<State, Command, Outcome> {
    const target = Number.isFinite(index) ? Math.trunc(index) : 0;
    const cursor = Math.min(Math.max(target, 0), this.lastIndex);
    return cursor === this.cursor ? this : new Timeline(this.#engine, this.steps, cursor);
  }
```

`BankAccount` hands out its balance and its history in the same way.

**What it gives us:** Nothing is ever undone by calculating backwards, so going back a hundred times cannot produce a wrong state.

**The price:** Memory for every step. Four small cars cost almost nothing. A large simulation would need another plan ([ADR 0004](../decisions/0004-timeline.md)).

## Strategy

The same timeline works with different rules. Which rules apply is decided by the engine it receives:

| Timeline with | Lets learners | Used in |
| --- | --- | --- |
| `CarFactoryEngine` | build, drive and paint cars | Steps 1 to 7 of _Classes and objects_, start page |
| `ReferenceLabEngine` | call phones and give them names | Step 8 |
| `BankEngine` | ask a cash box and a cash machine for money | The lesson _Encapsulation_ |
| `CoffeeEngine` | brew with two machines that keep one contract | The lesson _Abstraction_ |
| `VehicleEngine` | build three vehicles of one family and follow each call to the method that runs | The lesson _Inheritance_ |
| `PaymentEngine` | pay one bill in five ways through one call | The lesson _Polymorphism_ |
| `AssemblyEngine` | build and remove a house with its rooms and a team with its players | The lesson _Object relationships_ |
| `MemoryEngine` | point labels to jars, unhook them, and measure a sample on a board of its own | The lesson _Names and objects_ |

`Timeline` contains no `if` that asks which of the eight it has. That is the core of the Strategy pattern: one place that needs an answer, and interchangeable ways to find it. The [fifth lesson](../curriculum/curriculum.md#module-6-polymorphism) teaches the same idea with a checkout: it asks every way to pay with one call, `pay`, and each answers in the way of its own class.

## Observer

A tab learns about the work of another tab without asking for it. The session subscribes to the repository, and the browser tells the repository when the storage changes elsewhere. From [`createLessonSession.ts`](../../apps/web/src/stores/createLessonSession.ts):

```ts apps/web/src/stores/createLessonSession.ts
    repository.subscribe(outline.id, () => {
      catchUp();
```

The repository does not know who listens. The components of the workshop subscribe to the session in the same way, each to the part that it shows, and draw again only when that part changes.

**What it gives us:** A quiz answered in one tab appears in the other one at once, and no component reads the storage itself. How the two tabs agree is described in [ADR 0017](../decisions/0017-merging-progress.md).

## Adapter

An adapter gives an existing thing the interface that we need.

**The classic case.** The storage of the browser throws errors when it is full, blocked or damaged. `JsonStorage` wraps it and never throws. From [`storage.ts`](../../apps/web/src/services/storage.ts):

```ts apps/web/src/services/storage.ts
  write(key: string, value: unknown): boolean {
    try {
      if (!this.#store) return false;
      this.#store.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
```

**The wider sense.** The simulation describes each step as statements that belong to no language, such as "create `car_a` from `Car` with `'red'`". A `LanguageAdapter` writes them in the notation of one language. From [`python.ts`](../../packages/language-adapters/src/python.ts):

```ts packages/language-adapters/src/python.ts
      case 'create':
        return `${name} = ${statement.type}(${args(statement.values, statement.objects, true)})`;
      case 'call': {
        const line = `${name}.${snakeCase(statement.method)}(${args(statement.values, statement.objects)})`;
        // Python looks the method up when the line runs, and stops the program there.
        return statement.isMissing ? `${line}  # raises AttributeError` : line;
      }
```

The pictures also show pieces of code that are no whole statement, such as the first line of a class or a private field. The adapter spells those as well, in its `syntax`: `classHeader('Truck', 'Vehicle')` gives `class Truck(Vehicle):` in Python, `class Truck extends Vehicle {` in TypeScript, JavaScript and Java, and `class Truck : Vehicle` in C#. No picture asks which language it shows, so a new language needs one new adapter and its example programs, and the engines and the lessons do not change. Each adapter also says how its language refuses what the lesson shows: Python and JavaScript while the line runs, TypeScript, Java and C# before the program runs.

**Difference from the textbook:** The classic pattern wraps an object. `LanguageAdapter` wraps a set of rules for writing. And because the learner chooses between the adapters while the app runs, it is also a Strategy. Patterns describe intentions, and one piece of code can have two.

## Factory

Some objects should not be built by calling `new` directly. A function with a name says what is meant and checks what it gets. From [`car.ts`](../../packages/simulation-engine/src/car.ts):

```ts packages/simulation-engine/src/car.ts
  static restore(snapshot: CarSnapshot): Car {
    const { speed, fuel, engineOn } = snapshot;
    if (!isWithin(speed, CAR_RULES.maxSpeed) || !isWithin(fuel, CAR_RULES.tankSize)) {
      throw new RangeError('Snapshot is outside the limits of a valid car');
    }
```

And from [`storage.ts`](../../apps/web/src/services/storage.ts), where asking for the storage can already fail:

```ts apps/web/src/services/storage.ts
  static forBrowser(): JsonStorage {
    try {
      return new JsonStorage(globalThis.localStorage);
    } catch {
      return new JsonStorage(null);
    }
  }
```

`BankAccount.restore` refuses a picture whose balance is below zero or does not equal its history.

**Difference from the textbook:** These are static factory methods, a small and common idiom. The patterns _Factory Method_ and _Abstract Factory_ from the well-known book leave the choice of the class to subclasses or to a family of factories. We have nothing that needs them.

## SOLID

| Principle | Example |
| --- | --- |
| **S**ingle responsibility | `Car` knows the rules of one car. `CarFactoryEngine` knows the parking space. `Timeline` knows time. `narrate` knows which sentence belongs to an event. Each has one reason to change |
| **O**pen for extension, closed for change | A theme is a new file, one line in a list and its name in each language. The stylesheet, the settings and the contrast tests pick it up |
| **L**iskov substitution | The session works with `LocalProgressRepository` and with the repository of the tests. Both keep the same promise: `save` answers whether it worked and never throws |
| **I**nterface segregation | The storage of a browser has more functions than we use. `KeyValueStore` asks for the two that we need, so a replacement in a test has two methods |
| **D**ependency inversion | The session depends on the interface `ProgressRepository` and not on the class that writes to the browser |

The interface with two methods, from [`storage.ts`](../../apps/web/src/services/storage.ts):

```ts apps/web/src/services/storage.ts
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
```

**Where we stop:** The principles are questions and not targets. `gradeQuiz` is one function without an interface, because there is only one way to grade.

## Clean Architecture

The rules of the simulation are in the center and know nothing about their surroundings. The interface, the storage and the languages are outside and know the rules. Imports point inwards, and the linter checks it. From [`eslint.config.js`](../../eslint.config.js):

```js eslint.config.js
/** The folders of the web app, lowest first. A folder may only import from the ones before it. */
const LAYERS = ['domain', 'i18n', 'services', 'components', 'stores', 'hooks', 'features', 'app'];
```

We took the rule about the direction of dependencies and left the rest. Use case classes, presenters and separate data objects for each layer would be empty shells in an app without a server. The API of phase 6 will need more of them.

## Tests

Structure pays off when you test. Because the rules need no browser, a test can try six thousand random actions in a fraction of a second. Because the repository is injected, a test can fill up the storage with one line.

One test is special for a teaching project. It runs the Python class, the TypeScript class, the JavaScript class and the simulation with the same actions and compares every state ([`parity.test.ts`](../../packages/language-adapters/test/parity.test.ts)). The code that a learner reads behaves like the car that a learner sees. The bank has the same test for its cash box and its account ([`bank-parity.test.ts`](../../packages/language-adapters/test/bank-parity.test.ts)), the coffee machines for both of their classes ([`coffee-parity.test.ts`](../../packages/language-adapters/test/coffee-parity.test.ts)), the vehicle family for its four classes ([`vehicle-parity.test.ts`](../../packages/language-adapters/test/vehicle-parity.test.ts)), the checkout for its five ways to pay and the media classes of its transfer step ([`payment-parity.test.ts`](../../packages/language-adapters/test/payment-parity.test.ts)), the house and the team for their rooms and players ([`assembly-parity.test.ts`](../../packages/language-adapters/test/assembly-parity.test.ts)), and the labels and jars for their samples and the measurement ([`memory-parity.test.ts`](../../packages/language-adapters/test/memory-parity.test.ts)). More in the [testing strategy](../testing/strategy.md).

## Accessibility

The simulation produces a sentence for every event, next to the state and not from the picture. From [`narration.ts`](../../packages/simulation-engine/src/narration.ts):

```ts packages/simulation-engine/src/narration.ts
const car = carLetter(outcome.serial);
const others = unaffectedCars(step);
const unaffected: readonly NarrationMessage[] =
  others.length > 0 ? [{ id: 'unaffected', cars: others }] : [];
```

A person who does not see the animation gets the most important fact of the lesson as well: which cars did **not** change. An animation that also knew the rules would have made this much harder.

## Languages

The engine never writes a sentence. It names the event and its values, and each language builds its own sentence. `{ id: 'unaffected', cars: ['B', 'C'] }` becomes "Cars B and C did not change." in English. In Arabic it needs the dual form. More in [internationalization](internationalization.md).

## What we did not use

| Pattern | Why not |
| --- | --- |
| Singleton | There is one session for each lesson and one repository, because the app creates one of each. Nothing stops a test from creating more, and that is an advantage |
| Abstract base classes | Three engines share an interface and not a single line of code |
| State pattern for the car | The engine is on or off. Two values and a few conditions are easier to read than two classes |
| Event bus | The store already tells everyone who needs to know |

A pattern that solves no problem is a detour.

## Further reading

The book that named most of these patterns is _Design Patterns: Elements of Reusable Object-Oriented Software_ by Gamma, Helm, Johnson and Vlissides. Module 11 of the [curriculum](../curriculum/curriculum.md#module-11-design-patterns) will teach all 23.
