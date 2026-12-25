# Data models

Part 1 describes what the app really uses, version 0.5 included. Part 2 is the plan for accounts and a database. **Nothing in part 2 exists yet.**

# Part 1: What exists

## The simulation

```mermaid
classDiagram
  direction LR
  class SimulationEngine~State, Command, Outcome~ {
    <<interface>>
    +initialState: State
    +execute(state, command) Transition
  }
  class Timeline~State, Command, Outcome~ {
    -engine: SimulationEngine
    +steps: TimelineStep[]
    +cursor: number
    +current: TimelineStep
    +commands: Command[]
    +begin(engine)$ Timeline
    +replay(engine, commands, cursor)$ Timeline
    +dispatch(command) Timeline
    +seek(index) Timeline
    +next() Timeline
    +previous() Timeline
    +rewind() Timeline
  }
  class TimelineStep {
    +index: number
    +command: Command
    +outcome: Outcome
    +state: State
  }
  class CarFactoryEngine
  class ReferenceLabEngine
  class Car {
    +serial: number
    -color: PaintColor
    -engineOn: boolean
    -speed: number
    -fuel: number
    +restore(snapshot)$ Car
    +snapshot() CarSnapshot
    +start() CarResponse
    +switchOff() CarResponse
    +accelerate() CarResponse
    +brake() CarResponse
    +repaint(color) CarResponse
    +refuel() CarResponse
  }
  class CarSnapshot {
    +id: CarId
    +serial: number
    +color: PaintColor
    +engineOn: boolean
    +speed: number
    +fuel: number
  }
  class BankEngine
  class BankAccount {
    -balance: number
    -history: number[]
    +restore(snapshot)$ BankAccount
    +get balance() number
    +snapshot() LedgerSnapshot
    +deposit(amount) BankResponse
    +withdraw(amount) BankResponse
  }
  class LedgerSnapshot {
    +balance: number
    +history: number[]
  }
  class CoffeeEngine
  class CoffeeState {
    +beans: MachineSnapshot
    +capsules: MachineSnapshot
  }
  class MachineSnapshot {
    +water: number
  }
  class CoffeeOutcome {
    +status: accepted or refused
    +target: CoffeeObject
    +ran: MachineStep[]
    +reason: no-water or no-such-step
    +failed: MachineStep
  }
  class VehicleEngine
  class VehiclesState {
    +car: VehicleSnapshot or null
    +motorcycle: VehicleSnapshot or null
    +truck: VehicleSnapshot or null
  }
  class VehicleSnapshot {
    +wheels: number
    +speed: number
    +cargo: number, only on the truck
  }
  class VehicleOutcome {
    +status: accepted or refused
    +type: build or a method
    +target: VehicleObject
    +parts: ConstructorPart[]
    +searched: VehicleClass[]
    +ran: VehicleClass[]
    +change: VehicleChange
    +sounds: Honk[]
    +reason: built-already, not-built, no-such-method or full
  }
  class PaymentEngine
  class AssemblyEngine
  class AssemblyState {
    +house: rooms, or null
    +team: players, or null
  }
  class AssemblyOutcome {
    +status: accepted or refused
    +type: build, demolish, form, dissolve, take, leave or join
    +rooms or players: what went or stayed
    +reason: built-already, no-house, formed-already, no-team, kept-by-house, not-in-team or in-team-already
  }
  class PaymentsState {
    +card, cash, wallet, transfer: PaymentSnapshot
    +instant: PaymentSnapshot or null until it is added
  }
  class PaymentSnapshot {
    +money: number
  }
  class PaymentOutcome {
    +status: accepted or refused
    +type: pay or add
    +target: PaymentObject
    +owner: PaymentClass
    +overrides: PaymentClass or null
    +answer: PaymentAnswer
    +from: number
    +to: number
    +handed: number or null
    +returned: string
    +reason: not-enough, not-added or added-already
  }
  class MemoryEngine
  class MemoryState {
    +names: the sample of today and of backup, or null
    +measuring: the sample of the parameter, or null
    +samples: Sample[]
    +nextId: number
  }
  class Sample {
    +id: number
    +readings: number[]
  }
  class MemoryOutcome {
    +status: accepted or refused
    +type: create, alias, release, add, call or return
    +released: Sample[]
    +reason: measuring, no-object or not-measuring
  }
  SimulationEngine <|.. CarFactoryEngine
  SimulationEngine <|.. ReferenceLabEngine
  SimulationEngine <|.. BankEngine
  SimulationEngine <|.. CoffeeEngine
  SimulationEngine <|.. VehicleEngine
  SimulationEngine <|.. PaymentEngine
  SimulationEngine <|.. AssemblyEngine
  SimulationEngine <|.. MemoryEngine
  Timeline --> "1" SimulationEngine : asks
  Timeline *-- "1..*" TimelineStep : records
  CarFactoryEngine ..> Car : builds and calls
  Car ..> CarSnapshot : hands out
  BankEngine ..> BankAccount : builds and calls
  BankEngine ..> LedgerSnapshot : changes the cash box directly
  BankAccount ..> LedgerSnapshot : hands out
  CoffeeEngine ..> CoffeeState : counts the water
  CoffeeEngine ..> CoffeeOutcome : names the steps
  CoffeeState *-- "2" MachineSnapshot
  VehicleEngine ..> VehiclesState : builds and changes
  VehicleEngine ..> VehicleOutcome : names the classes
  VehiclesState *-- "0..3" VehicleSnapshot
  PaymentEngine ..> PaymentsState : counts the money
  PaymentEngine ..> PaymentOutcome : names whose pay ran
  PaymentsState *-- "4..5" PaymentSnapshot
  AssemblyEngine ..> AssemblyState : builds and removes wholes
  AssemblyEngine ..> AssemblyOutcome : names what went and what stayed
  MemoryEngine ..> MemoryState : points names and lets samples go
  MemoryEngine ..> MemoryOutcome : names the samples that were let go
  MemoryState *-- "0..*" Sample
```

The bank keeps two ledgers of the same shape. The account is rebuilt with `BankAccount.restore` and changes only through its methods. The cash box is a plain snapshot that the engine changes without asking any rule, which is the point of the lesson.

The coffee machines keep only their water. Which steps a machine runs, and which of them other code may call, are fixed rules of the engine (`MACHINE_STEPS`, `HAS_PUBLIC_STEPS`) and not state. The outcome therefore names the steps that ran and, after a refusal, the step that failed: the pump of an empty tank, or a step that the machine does not offer. An accepted outcome holds the water before and after, an accepted fill of a full tank holds the same number twice.

The vehicles keep only what a learner sees on each object: its wheels, its speed and, on the truck, its crates. Which class writes which method, which methods call the one above with `super` and which fields each constructor sets are fixed rules of the engine (`OWN_METHODS`, `EXTENDS_BASE`, `OWN_FIELDS`, `BASE_OF`), and not state. A build names the parts of the constructors in the order in which they set their fields, the base class first. A call names the classes in which it looked for the method and the methods that ran, in the order in which they started, because the picture shows the call climbing to them. The tickets of the transfer step have no timeline: `priceCall` gives the price, the classes searched and the methods that ran for one fare.

The ways to pay keep only their money. The class of each object, the class that it extends, and the words in which each class says yes or no are fixed rules of the engine (`PAYMENT_CLASS_OF`, `PAYMENT_BASE_OF`, `PAYMENT_ANSWERS`), and not state. A payment names the class whose `pay` ran, the class above whose `pay` it replaced, if there is one, the answer, the money before and after, what cash handed over, and what `pay` returns in the programs of the lesson, word for word. A `pay` that says no is a call as well: it ran, its answer is a refusal, and the money stays the same. The media player of the transfer step has no timeline: `playCall` names the class whose `play` runs for one item and how the item plays.

The labels and jars keep which sample each name of the program leads to, the frame of `measure` while it runs, and every sample that a name leads to, with its readings. The reading that each name adds and the reading of a measurement are fixed rules of the engine (`READINGS`, `MEASURED`), and not state. A sample that no name leads to any more is not kept. The outcome of the step names it under `released`, as it was when it was let go, and the picture draws it once more for its exit. Ids count from 1 and are never given twice, so a jar number never comes back for another sample. The shared documents of the transfer step have no timeline: one store keeps whether the document was corrected and whether a copy exists.

Everything in a step is read-only. A new action creates a new step and a new timeline.

## Saved on the device

One entry for the preferences and one for each lesson, in the local storage of the browser. A finished lesson _Classes and objects_ needed about 750 bytes in version 0.1.0, and every further action about 40. Version 2 adds about 90 bytes for the round and the counts of changes. The entries of the bank, the coffee machines, the vehicles, the checkout, the assembly laboratory and the research laboratory have not been measured. The fare of the ticket lab, the playlist of the media player and the shared documents of lesson 8.1 are not saved and last until the page is closed. The library of lesson 7.1 is not saved either, and starts again whenever its step is opened.

**`objectverse.preferences`**

| Field | Values | Default |
| --- | --- | --- |
| `theme` | `system`, `light`, `dark` | `system` |
| `motion` | `system`, `full`, `reduced`, `off` | `system` |
| `textSize` | `normal`, `large`, `extra-large` | `normal` |
| `mode` | `realLife`, `developer` | `realLife` |
| `programmingLanguage` | `python`, `typescript` | `python` |
| `locale` | `en`, `ar`, or nothing before the first page | – |
| `lastLesson` | Id of the lesson that was open last. `/learn` continues there | – |

**`objectverse.progress.<lesson>`**, for example `objectverse.progress.classes-and-objects`

| Field | Content |
| --- | --- |
| `version` | `2` |
| `round` | Grows when the learner starts over. A later round replaces everything from an earlier one, and the new example of the lesson starts over with it, in every tab |
| `completed`, `tasks` | Steps that were finished, small goals reached such as `repaint` in the workshop or `box-overdraw` in the bank. Sorted, and never taken back |
| `lastStep` | Step that was open last |
| `commands`, `cursor` | Everything the learner did in the simulation, in order, and the position in this recording |
| `prediction`, `predictionRevealed` | Chosen answer in step 3 and whether the result was shown |
| `transfer` | Answers in step 8 |
| `quizAnswers`, `quizSubmitted` | Answers in step 9 and whether they were checked |
| `revisions` | How often each part changed: `position`, `recording`, `prediction`, `transfer`, `quiz` |

**Two tabs** merge what they know instead of overwriting each other. The rules are in [ADR 0017](../decisions/0017-merging-progress.md) and in [`lessonProgress.ts`](../../apps/web/src/domain/lessonProgress.ts).

**Version 1** used the key `objectverse.lesson.<lesson>` and had no round and no counts. It is converted when it is read and stays untouched, so that a tab that still runs version 1 cannot overwrite version 2. A tab never overwrites data of a later version.

**Changing the format:** Raise `VERSION` in [`progressRepository.ts`](../../apps/web/src/services/progressRepository.ts) when ids of steps, tasks or answers change, or when the rules of a simulation change. Older data is then ignored. Once real learners have progress that matters, write a conversion instead, like the one from version 1.

**If the browser refuses to store,** for example because the storage is full or switched off, the progress lasts until the page is closed, and the lesson says so.

**Deleting it:** "Start over" in the lesson empties the progress, also in other tabs. The browser deletes everything when the visitor clears the data of the website. A lesson that is still open in a tab keeps what it shows and stores it again with its next change, because a missing entry looks the same as storage that refuses to work. Close the tabs of the app before clearing its data.

## Content

| File | Describes | Checked by |
| --- | --- | --- |
| `content/curriculum/modules.json` | 19 modules: status, phase, level, what they require | `curriculumSchema` |
| `content/curriculum/<language>.json` | Title and summary of each module | `curriculumTextSchema` |
| `content/lessons/<lesson>/<language>.json` | One complete lesson in one language, with a text for each programming language where they differ | `lessonSchema`, described in [lesson format](../curriculum/lesson-format.md) |
| `content/references/<lesson>.json` | Claims and where they are written | `referenceSchema` |
| `content/code-examples/<lesson>/` | Real programs and a list of what they print | The tests run them, and the TypeScript compiler checks them |

# Part 2: Planned for phase 6

## Content in the database

Lessons stay files in the repository, because reviews and history work well there. A published lesson is copied into the database as a **content version**. Progress and quiz attempts then point to exactly the text that the learner saw.

```mermaid
erDiagram
  COURSE ||--|{ MODULE : contains
  MODULE }o--o{ MODULE : requires
  MODULE ||--|{ LESSON : contains
  LESSON ||--|{ CONTENT_VERSION : "published as"
  CONTENT_VERSION ||--|{ TRANSLATION : "written in"
  HUMAN_LANGUAGE ||--o{ TRANSLATION : of
  CONTENT_VERSION ||--o{ CODE_EXAMPLE : shows
  PROGRAMMING_LANGUAGE ||--o{ CODE_EXAMPLE : "written in"
  CONTENT_VERSION ||--|{ CLAIM : makes
  REFERENCE ||--o{ CLAIM : supports
  CONTENT_VERSION ||--o| QUIZ : ends
  QUIZ ||--|{ QUESTION : asks
  QUESTION ||--|{ ANSWER : offers
  CONTENT_VERSION ||--o{ EXERCISE : offers

  CONTENT_VERSION {
    uuid id PK
    uuid lesson_id FK
    int number
    int schema_version
    text content_status "draft, technically-checked, human-reviewed, revision-required"
    timestamp published_at
  }
  TRANSLATION {
    uuid content_version_id PK, FK
    text language_code PK, FK
    json body "the lesson file"
    text review_status "original, ai-translated, human-reviewed"
  }
  CODE_EXAMPLE {
    uuid id PK
    text source
    text expected_output
    timestamp last_run_at
  }
  CLAIM {
    uuid id PK
    text statement
    text section
    date accessed
    text check_status "confirmed, unconfirmed"
  }
  ANSWER {
    uuid id PK
    text key "same in every language"
    boolean is_correct
  }
```

## Learners in the database

```mermaid
erDiagram
  USER ||--o{ LEARNING_PROGRESS : makes
  LESSON ||--o{ LEARNING_PROGRESS : in
  USER ||--o{ ATTEMPT : starts
  QUIZ ||--o{ ATTEMPT : of
  ATTEMPT ||--|{ ATTEMPT_ANSWER : contains
  ANSWER ||--o{ ATTEMPT_ANSWER : chosen
  USER ||--o{ SUBMISSION : "hands in"
  EXERCISE ||--o{ SUBMISSION : for

  USER {
    uuid id PK
    text email UK
    text role "learner, author, admin"
    timestamp created_at
  }
  LEARNING_PROGRESS {
    uuid user_id PK, FK
    uuid lesson_id PK, FK
    uuid content_version_id FK
    json recording "commands, position"
    json answers
    json tasks
    timestamp updated_at
  }
  ATTEMPT {
    uuid id PK
    uuid user_id FK
    uuid quiz_id FK
    timestamp submitted_at
    int correct
    int total
  }
  SUBMISSION {
    uuid id PK
    uuid user_id FK
    uuid exercise_id FK
    text body
    text result
    timestamp created_at
  }
```

More tables belong to a learner and have no further relations:

| Table | Belongs to | Columns besides the keys |
| --- | --- | --- |
| `profile` | One user | `display_name`, optional |
| `user_preference` | One user | Language, mode, programming language, `updated_at` |
| `bookmark` | User and lesson | Step |
| `note` | User and lesson | Step, text, `updated_at` |
| `achievement` | Nobody, it is a list of what can be earned | Key, rule |
| `user_achievement` | User and achievement | `earned_at` |
| `learning_recommendation` | User and lesson | Reason, shown to the learner, and `dismissed_at` |

**Indexes to start with:** `learning_progress (user_id, updated_at)`, `attempt (user_id, submitted_at)`, `note (user_id, lesson_id)`, and a unique index on `content_version (lesson_id, number)`.

**What we do not store:** Birthday, phone number, address, university, gender, location, or the type of device. The display name is optional. Passwords are never stored in readable form, and a login through the university would be better still.

**Deleting an account** deletes the row in `USER` and everything that points to it. Backups are overwritten after a fixed time that the privacy page names.

## Merging local and synchronized progress

A learner starts without an account and signs in later. Then two recordings of the same lesson can exist.

**1. Ask first.** Computers at a university are shared, so the progress on the device may belong to somebody else. At the first sign-in the app asks: "Add the progress from this device to your account?" Nothing is added without an answer. The local progress stays where it is if the answer is no.

**2. Merge by these rules:**

| Part | Rule | Reason |
| --- | --- | --- |
| Finished steps and tasks | Keep everything from both sides | What somebody has learned is not unlearned |
| Recording of the cars and position | Take the newer one as a whole | Commands depend on each other. Mixing two recordings would tell a story that never happened |
| Step that was open last | Follows the recording | The page should match the cars |
| Prediction and transfer answers | An answer wins over no answer. If both exist, the newer one counts | Nobody has to answer again |
| Finished quizzes | Each becomes an attempt of its own | Attempts are history and are never overwritten |
| Language, mode, programming language | The account wins, unless it has no value yet | They should be the same everywhere |
| Theme, motion, text size | The device wins | A phone in the sun needs other settings than a desktop |

**3. Afterwards** the local copy belongs to the account. Signing out removes it from the device.

**Properties that tests have to prove:**

- Merging twice gives the same result as merging once.
- The order of two devices does not matter.
- No finished step and no attempt is ever lost.
- The merged recording is accepted by the engine from its first to its last command.

**Needed before:** Version 2 counts the changes of each part and merges two tabs with [the same rules](../decisions/0017-merging-progress.md), so the merge itself exists. An account adds a second source. Counts from two devices do not compare as well as those of two tabs, because each device counts on its own. Phase 6 therefore adds a time that the server sets with its own clock, as the clock of a device can be wrong.

## Learning events

Planned as backlog item B-28 in phase 2. The goal is to find out whether the lesson teaches, and not what a person does all day.

| Event | Recorded when | Values |
| --- | --- | --- |
| `lesson_started` | The first action in a lesson | Lesson |
| `prediction_submitted` | The result is shown | Lesson, answer, right or wrong, first or later try |
| `step_replayed` | Somebody moves back in the recording | Lesson, step |
| `hint_opened` | A hint is opened | Lesson, hint |
| `transfer_answered` | A question in step 8 is answered | Lesson, question, answer, right or wrong |
| `lesson_completed` | The quiz is checked and all steps are done | Lesson, number of right answers |

Every event also has a day. The time of day is not recorded.

**Two kinds of questions, kept apart:**

| Learning outcome                     | Engagement                    |
| ------------------------------------ | ----------------------------- |
| First answers that were right        | Lessons that were finished    |
| Result before and after a lesson     | Hints that were opened        |
| Right answers about a new example    | Steps that were replayed      |
| How often each wrong idea was chosen | How often a quiz was repeated |

A high number on the right says nothing about the left.

**Rules:**

| Topic | Rule |
| --- | --- |
| Consent | Off until the visitor switches it on. The switch says in one sentence what is recorded. Switching it off stops recording at once |
| Place | Local storage, as the entry `objectverse.events`. An adapter writes them, so that another place can be added without changing the lesson |
| Never recorded | Names, email addresses, source code, notes, free text, and settings for accessibility such as motion and text size |
| Retention | 90 days and at most 1,000 events. Older ones are deleted when the app starts |
| Access | A page shows all events in readable form and lets the visitor save them as a file |
| Deletion | One button deletes all events. "Start over" deletes the events of that lesson |
| External services | None. Sending events anywhere needs a decision by the owner, a privacy notice and a separate consent |
