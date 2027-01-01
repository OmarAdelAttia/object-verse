# Lesson format

How a lesson is stored, what the app does with it, and how to write or translate one.

## The files of a lesson

| File | Content | Checked by |
| --- | --- | --- |
| `content/lessons/<lesson>/outline.json` | The steps in their order, their kinds and their tasks. The same in every language | [`outlineSchema`](../../packages/educational-content/src/outline.ts) |
| `content/lessons/<lesson>/<locale>.json` | All texts of the lesson in one language | [`lessonSchema`](../../packages/educational-content/src/lesson-schema.ts) |
| `content/references/<lesson>.json` | Sources, at least one for each page or section that a claim or a text cites, one for each passage that backs it | `referenceSchema` in the same file |
| `content/code-examples/<lesson>/` | Example programs in each programming language, with their expected output in `manifest.json` | Tests run every program |
| `content/curriculum/modules.json` | Position, prerequisites and lessons of each module | [`curriculumSchema`](../../packages/educational-content/src/curriculum.ts) |
| `apps/web/src/locales/<locale>/<lesson>.json` | Words that only the pictures of this lesson need, such as the labels of a machine | The tests of the dictionaries |
| `apps/web/src/features/lessons/<lesson>/` | The simulation of the lesson and what it draws ([ADR 0016](../decisions/0016-lesson-architecture.md)) | Unit, component and browser tests |

The schemas run in the tests and not in the browser. A lesson that does not fit the schema therefore never reaches a visitor, and visitors do not download a validator.

## What a lesson contains

| Part | Purpose |
| --- | --- |
| `review` | Review status of the content and of the translation. The app shows it to learners |
| `question`, `summary`, `minutes`, `objectives`, `prerequisites` | What the lesson is about and whom it suits |
| `steps` | The texts of each step in the outline, by its id. Each has the same text twice, as `realLife` and `developer`, and the labels of its tasks |
| `workbench` | The name of the workbench, its button that clears it, and what it shows before anything has happened |
| `prediction` | The question asked before the experiment |
| `concepts` | Terms with `simple`, `formal`, `here` (where it appeared), `mixUp` (a common confusion) and `sources` |
| `analogyLimits` | Where the everyday situation stops being true |
| `code` | One explanation for each marked part of the class, an example program, and one mistake with its repair |
| `whenToUse` | What the idea gains and costs, when to use it and when not |
| `transfer` | The same idea in another situation, in one or more parts, and the rule that they share |
| `quiz` | Questions with feedback for every option. A question can show a program |
| `praise`, `interview`, `recap` | The words after a quiz without a mistake, questions with model answers, and sentences to remember |

Texts may contain `**important**` and `` `code` ``. Nothing else is interpreted, so a content file can never inject markup into the page. Every sentence of a lesson is shown through [`RichText`](../../apps/web/src/components/RichText.tsx), and so is a heading inside a step, such as _Whose `play`?_ in lesson 6.1, which asks about a name of the code. The title of a lesson, the names of steps and the labels of buttons are shown as they are, because the title of the tab and `aria-label` show them too, so they stay without marks. A journey in [`lesson.spec.ts`](../../tests/e2e/lesson.spec.ts) fails when a page shows a mark as a character.

**Texts for the chosen programming language** ([ADR 0022](../decisions/0022-programming-languages.md)). Where a text depends on the programming language, the file holds one text for each offered language, `{ "python": "…", "typescript": "…", "javascript": "…" }`, and the page shows the one that the learner chose ([`inLanguage`](../../packages/educational-content/src/languages.ts)). Every other text is a string that is true in every language. Each variant stands alone and explains its own language, never a comparison, and a shared string names no programming language. The [schema](../../packages/educational-content/src/lesson-schema.ts) says which texts may have variants: the explanations of _Developer_ mode, questions and their feedback, the formal parts of a concept and its sources, and most texts about the code. _Real life_, titles, the plain explanation of a term, the labels of tasks and the summary never do. A term varies only where a language names the idea with a word of its own, as C# writes `base` for `super`, and so does a label that is shown as it is ([ADR 0028](../decisions/0028-csharp-top-level-programs-and-roslyn-watch.md)). A shared text writes such a word as code, `` `super` ``, because the page spells only code for the chosen language ([ADR 0027](../decisions/0027-names-spelled-for-the-language.md)). [`content.test.ts`](../../packages/educational-content/test/content.test.ts) checks these rules, and the tests of the dictionaries check that every `{language, select, …}` in the words of the pictures has a branch for each offered language.

**Version 2 fits every lesson.** The ids of steps, tasks and marked parts come from the outline and the programs of each lesson. A test checks that every language has the same ids, and that each lesson has exactly one step of each kind except the workbench.

## The lesson template

The brief lists 31 elements that every lesson should support. This is where each one is in the first lesson.

| # | Element | Where in lesson 2.1 |
| --- | --- | --- |
| 1 | Lesson title | Heading, page title |
| 2 | Learning objectives | "About this lesson" in step 1 |
| 3 | Prerequisites | "About this lesson", one line per mode |
| 4 | Difficulty level | Roadmap |
| 5 | Estimated completion time | "About this lesson" |
| 6 | Real-world problem | "We build two identical cars and start one. What happens to the other?" |
| 7 | Everyday analogy | Car factory, then phones |
| 8 | Interactive animation | Blueprint, assembly, driving |
| 9 | Simple explanation | `simple` for each of nine terms |
| 10 | Formal academic definition | `formal`, open in Developer mode and one click away in Real life mode |
| 11 | Interactive diagram | The blueprint with labels. **A UML diagram follows in phase 3** |
| 12 | Code implementation | Step 6 |
| 13 | Line-by-line explanation | Nine marked parts. Each is explained and highlighted |
| 14 | Execution visualization | The executed part lights up, and the program so far is written out |
| 15 | Expected output | Under every program, confirmed by running it |
| 16 | Language comparison | A switch of the programming language. The code and every text that depends on it follow the choice. **Side by side follows in phase 3** |
| 17 | Common mistakes | "Easy to mix up" for each term, and the shared list |
| 18 | Incorrect implementation | One list for all cars |
| 19 | Correct implementation | One list for each car |
| 20 | Advantages | "When is a class worth it?" in step 6 |
| 21 | Disadvantages | Same section |
| 22 | Appropriate use cases | Same section |
| 23 | Situations to avoid | Same section |
| 24 | Knowledge-check questions | Prediction, two transfer questions, six quiz questions |
| 25 | Practical exercises | Eight tasks in the workshop. **Writing code follows in phase 2** |
| 26 | Interview questions | Three, after the quiz |
| 27 | Summary | "What to remember", after the quiz |
| 28 | Flashcards | **Phase 2.** The concepts already hold both sides of a card |
| 29 | Academic references | "Sources" in step 5 |
| 30 | Further reading | The same list. **A graded reading list follows in phase 2** |
| 31 | Previous and next lesson | Previous and next step. **Between lessons as soon as there are two** |

## Writing a lesson

1. **Start with the question.** Which wrong expectation does the lesson repair? Write the prediction and the transfer question first. The rest of the lesson has to make the second one answerable.
2. **Choose the situation** from [the analogies](analogies.md) and write down where it ends.
3. **Write the rules as a simulation** in `packages/simulation-engine`, without React, and test every boundary.
4. **Draw the storyboard** ([format](../animations/storyboards.md)) before animating anything.
5. **Write the example programs**, run them and put their real output in the manifest. Mark the parts with comments:

   ```python
   # @region start
   def start(self):
       ...
   # @end
   ```

   The markers are removed before the code is shown. Every language has to mark the same parts.

6. **Write both explanations.** Real life mode uses no word that the lesson has not introduced. Developer mode may use the vocabulary listed under its prerequisites. Where a sentence is true only in one programming language, write it once for each, and keep it neutral where the languages agree. Where a language lacks the word that a sentence teaches, such as an interface in JavaScript, its variant says what stands in for it and whether anything checks it ([ADR 0023](../decisions/0023-javascript-stand-ins.md)).
7. **Explain every answer**, also the wrong ones. Good feedback names the idea behind the mistake and never only says "wrong".
8. **Open every source** and add it to the references. A source counts only after its passage was read (`check: "confirmed"`). Unconfirmed sources never appear in the app. Cite a source in each concept whose text it supports, in the variant of every programming language that needs it, because a learner sees the sources of the texts that they read. A source that no concept cites is shown to every learner, unless `languages` names those who need it ([ADR 0025](../decisions/0025-sources-of-the-chosen-language.md)). Quote the passage word for word from the section that the address of the source names, and write […] where you leave something out. The list names each link by the `title` and `section` of its source, so both have to make sense to a learner. Sources that quote one section share its link, and a test refuses two links of one name in the list of any programming language. Each source also needs its row in the [claims and sources](claims-and-sources.md), and every page and section that a row links needs a source with exactly that address. A test checks both directions.
9. **Set the review status** to `draft`. Only a person who reviewed the lesson can change it. A test rejects `human-reviewed` until that has happened.

## Adding a lesson

The name of the folder is the id of the lesson, written like `encapsulation`, and it is the same in every place below. Nothing has to be registered.

1. **The rules:** an engine in `packages/simulation-engine` with tests for every boundary, a function that describes each step as statements for the code panel (like [`bank-code.ts`](../../packages/simulation-engine/src/bank-code.ts)), and one that describes it as messages with values, which the app phrases (like [`bank-narration.ts`](../../packages/simulation-engine/src/bank-narration.ts)).
2. **The programs:** the class and the example programs in `content/code-examples/<lesson>/`, in every programming language, with their real output in `manifest.json`. A parity test runs the programs and the engine with the same actions, like [`bank-parity.test.ts`](../../packages/language-adapters/test/bank-parity.test.ts). The TypeScript programs are also type-checked (`content/code-examples/tsconfig.json`). A line that must not compile carries `// @ts-expect-error`, so the compiler proves the refusal that the lesson shows.
3. **The content:** `outline.json`, `en.json` and the other languages in `content/lessons/<lesson>/`, the sources in `content/references/<lesson>.json`, and the id in the `lessons` of its module in `content/curriculum/modules.json`.
4. **The words of the pictures:** `apps/web/src/locales/<locale>/<lesson>.json` for every available language. Add the file to `CustomTypeOptions` in [`i18n.ts`](../../apps/web/src/i18n/i18n.ts), so that keys are checked.
5. **The page:** a folder `apps/web/src/features/lessons/<lesson>/` with
   - `session.ts`: a `LessonSimulation` (engine, tasks, example run, prediction) and `createLessonSession(simulation)`. Its outline comes from `outlineOf('<lesson>')` in the [catalog](../../apps/web/src/services/catalog.ts). The linter refuses an import of `outline.json` in a lesson, because the bundler would make it a file of its own, which the start page would load too,
   - `examples.ts` with `createCodeExamples` and one `() => import('virtual:code-examples/<lesson>/<language>')` for each programming language, so that a learner downloads the code of the chosen one only, and a hook that phrases the messages of the engine, like [`useBankNarration.ts`](../../apps/web/src/features/lessons/encapsulation/useBankNarration.ts),
   - the components that the shared page asks for: `Stage`, `Controls`, `ObjectState` and `TransferPicture`. Each part of the transfer step is an instance of `TransferPicture` of its own, so what the parts share lives in one store of the lesson, made with [`createTransferStore`](../../apps/web/src/stores/createTransferStore.ts) so that it starts over with the lesson, like [`library.ts`](../../apps/web/src/features/lessons/object-relationships/library.ts),
   - `<Name>Lesson.tsx`, whose default export passes them to `<Lesson>`, as the [car lesson](../../apps/web/src/features/lessons/classes-and-objects/ClassesAndObjectsLesson.tsx) does.
6. **The tests:** reset the new session in [`setup.ts`](../../apps/web/test/setup.ts), and every store of its own, such as the choice of a view. One test starts the lesson over on the step _Try a new example_, with `startOver` of [`renderApp.tsx`](../../apps/web/test/renderApp.tsx), and finds the picture as at first. The tests over all lessons (content, dictionaries, programs, accessibility of every step, layout at 320 pixels and with large text) include the new one by themselves. Add a journey through the lesson, a way through it with the keyboard alone, accessibility checks for states that only appear after an action, its states and decisive frames for the reference pictures, among them one in the colors of the system in [`forced-colors.spec.ts`](../../tests/visual/forced-colors.spec.ts), and the lesson in `LESSONS` of [`budget.spec.ts`](../../tests/budget/budget.spec.ts).
7. **The documents:** the storyboard, the claims and sources, the analogy and its limits, the status in the [curriculum](curriculum.md), and the review packages. Compare the storyboard with the reference pictures, and correct whichever is wrong. Many documents also list the lessons one by one. Search them for the previous lesson, such as _the checkout_ or `payment-parity`, and add the new one: the README, the [overview](../architecture/overview.md), the [patterns](../architecture/patterns.md) and [data models](../architecture/data-models.md), the [testing strategy](../testing/strategy.md), the [budgets](../performance/budgets-and-results.md), the [manual checklists](../accessibility/manual-checklists.md), which need a path and rows in their sections, and the [demo script](../demo-script.md).
8. **Two sentences that count the lessons:** `landing.curriculumTitle` and `roadmap.lead` in `ui.json` of every language name how many lessons are open and which. A test checks only the number of modules in them, so a lesson in a module that is open already leaves them wrong without a failing test.

Lessons link to each other by themselves: the first step leads to the lesson before, the last step to the lesson after, in the order of `modules.json`.

### What the second lesson taught

Each of these cost time while the bank was built.

| Trap | What to do |
| --- | --- |
| A number in a message is written as `String` writes it, without separators | Format numbers in code with `Intl.NumberFormat(formattingLocale(locale))` before they go into a message, as [`amounts.ts`](../../apps/web/src/features/lessons/encapsulation/amounts.ts) does |
| A value of the state table that starts with a number takes the direction of the number | In a right-to-left language, start it with a right-to-left mark, and wrap each number of a list in an isolate. Only there: in English the invisible marks stop the search of the browser from finding the list |
| An animation that starts with a step does not start again on the next step | Give the element a `key` that contains the index of the step. The final state is the normal style, and each animation fills `backwards`, so without movement the end appears at once |
| A label on a frame overlapped its content when it needed two lines on a phone | A `fieldset` with a `legend` keeps the border running through the label, whatever its height |
| Two objects side by side did not fit with text twice the usual size | `repeat(auto-fit, minmax(min(100%, 9rem), 1fr))`. Measured in `rem`, the columns stack when the text grows |
| A picture changes after a button, and a screen reader hears nothing | The focus stays on the button, so the sentence that changes is a status message (`role="status"`) |

### What the third lesson taught

Each of these cost time while the coffee machines were built.

| Trap | What to do |
| --- | --- |
| An attribute selector alone in a CSS module, such as `[data-away]`, applies to the whole page | Put a class of the module in front of it, as in `.housing > [data-away]` |
| A choice of the view, such as a transparent housing, is no action of the learner | Keep it out of the session, in a store of its own like [`housing.ts`](../../apps/web/src/features/lessons/abstraction/housing.ts). It records nothing and completes no task |
| Two components imported each other for one shared piece | Move the piece into a file of its own, like [`StepResultIcon.tsx`](../../apps/web/src/features/lessons/abstraction/StepResultIcon.tsx) |
| Without movement, a step that fades in from 40 % showed its result before its turn | Keep the part that carries the result, such as a tick, at its empty look until the delay has passed (`lampWaits` in `CoffeeMachine.module.scss`). The bank had the same fault and has the same fix now, and frames with reduced movement keep both in place |
| stylelint refuses `from` beside percentages in one rule of keyframes | Write `0%` instead of `from` |
| A test that asks for all status messages also finds the empty ones of other parts | Look inside the part, or filter for the text |
| With text twice the usual size, a long word such as "Implementation" or a row with a file name and a button reached out of its box | Headings break a word that is longer than the line (`overflow-wrap` in `global.scss`), and a row of a label and a button wraps |
| A click that changes the layout leaves the pointer over another button, which then looks hovered in a reference picture | Move the pointer away before the picture |

### What the fourth lesson taught

Each of these cost time while the vehicle family was built.

| Trap | What to do |
| --- | --- |
| A screen reader read the parts of a row as one word, such as "6 wheels0 km/h" or "LoadNot found". Items of a flex row look apart, but nothing separates their text | Put a space as text between the parts, `{' '}` in JSX, also before a part that only sometimes appears. The component tests read the text without the hidden parts (`spoken()` in `vehicleLesson.test.tsx`) |
| The parts of one request need an order, and the delays were scattered over several style files | Count the request in beats once, in [`familyPicture.ts`](../../apps/web/src/features/lessons/inheritance/familyPicture.ts). [`atBeats()`](../../apps/web/src/features/visualizer/beats.ts) hands each beat to the styles as a custom property, and `at()` in [`_beats.scss`](../../apps/web/src/styles/_beats.scss) turns it into a delay. Both are shared by every lesson that counts in beats. Each part keeps its look when the movement is over, so the order can still be read afterwards |
| Code such as `super().__init__(4)` broke inside a name in a narrow card | Offer a break after each dot with `<wbr>`, as `Breakable` in `VehicleStage.tsx` does. Since the fifth lesson the shared [`BreakableCode`](../../apps/web/src/components/BreakableCode.tsx) offers breaks after an opening parenthesis and before the dot of a member, for every lesson |
| A tag that appears and disappears, such as _No change_, moved everything below it | Lay it over the picture, where it takes no room |
| An object that does not exist yet was marked as unchanged | Mark only what exists. An empty place says _Not built yet_ instead |
| A cell for a field that an object does not have showed a dash or 0 | Name the absence in words, such as _No cargo bed_. `isAbsent` of the state table writes it in italics |
| Answers of a quiz that name code showed their backticks | Answers are rich text now. Browser tests choose an answer by the words that the page shows, with `plain()` from `tests/support/app.ts` |
| A sentence named the tickets as the code does while the cards used everyday names | Name everything as the cards of the same mode do: everyday names in _Real life_, class names in _Developer_ |
| Two parts of one step showed the same classes, but each kept a fare of its own, so the second contradicted the first | Share what belongs to the class, here in [`ticketFare.ts`](../../apps/web/src/features/lessons/inheritance/ticketFare.ts). A status message that would change with it names no number, so that a screen reader does not announce both parts |
| The family, its caption and its buttons are 1,005 pixels high, more than the column beside the text on a laptop | Measure the column at 1440 × 900 before the layout is final. In full screen, everything fits. A wider workbench for such lessons is in the [backlog](../product/backlog.md) |
| A rule that holds in Java, that constructors are not inherited, was written as a rule for all languages. Python inherits `__init__`, and TypeScript gives a class without a constructor one that calls `super` | Check every general sentence against both languages of the code, and name the language when it holds only for some. The claim table needs a source for each language |
| The pitfall named a compiler error, TS2377, that no test asked the compiler for | Let a test ask the compiler for every error number that a text names, as [`vehicle-parity.test.ts`](../../packages/language-adapters/test/vehicle-parity.test.ts) does, and find the number in the text of every language |
| Firefox breaks `km/h` after the slash in a narrow card | Still open. A word joiner would prevent it, but it also changes every text that tests compare |
| On a phone, the state table of three vehicles was wider than the screen, and the column of the truck was cut off | Repaired with B-49: when the columns do not fit, every object gets a table of its own ([ADR 0020](../decisions/0020-state-table-layout.md)). Still look at the table at 320 pixels with every object built, in both languages |

### What the fifth lesson taught

Each of these cost time while the checkout was built.

| Trap | What to do |
| --- | --- |
| Five objects did not fit side by side as cards, and a sixth would not fit either | One row for each object, as on the checkout page of a shop. A wide stage lines the parts of the rows up in columns of fixed widths in `rem`, under headings, so they align without measuring their content. A narrow one stacks them and names each part. This is the way of [B-46](../product/backlog.md) for lessons with many objects |
| A mark inside a row, such as _Asked to pay_ or _No change_, took room and moved the parts of the row | Put marks on the top edge of the row, in the space between the rows |
| A row in _Developer_ named only the class, so two objects of one class would look the same | Name the object with its class, as a declaration does: `card: Card` |
| The rows passed at 320 pixels and failed with text twice the usual size, because a column of the money sized `auto` left 36 pixels for the name | Switch the layout of a row with a container query in `rem`, here 18 rem, so that it follows the size of the text, and stack the parts below it. Run the tests `the page adapts` for a new lesson early, not only in the full check |
| Long code in a sentence, such as `class InstantTransfer(BankTransfer)`, ran out of its line with large text | Lesson texts break inline code after an opening parenthesis and before the dot of a member, with [`BreakableCode`](../../apps/web/src/components/BreakableCode.tsx), and anywhere as a last resort. Write code with [`InlineCode`](../../apps/web/src/components/InlineCode.tsx), which uses it, also on buttons and in narrow cards |
| Questions of a quiz that name code showed their backticks, since lesson 4.1 | The question is rich text now, as the answers already were |
| The tests with large text ran in _Real life_ only, and in _Developer_ buttons with code ran out of their box in lessons 3.1, 5.1 and 6.1. The label of a button is a flex item, and a flex item is never narrower than its longest part that cannot break | Write code on buttons with `InlineCode`: it offers breaks at brackets and dots, and its `overflow-wrap: anywhere` lets the label shrink below a long name. The tests `the page adapts` run in both modes since [B-50](../product/backlog.md) |
| With text twice the usual size, a tree of three levels left 2 rem beside the price for a class name of 6.7 rem, so `StudentTicket` broke every three letters, and the test passed | When a tree is narrower than its names need, make its steps smaller and put the price below the name, with a container query in `rem`, 14 rem in the ticket tree. Look at the result as well: a test that finds nothing cut off says nothing about names that are unreadable |
| The parts of a method, its label, the mark _Did not run_ and its text, ran together for screen readers, as in the fourth lesson | The same rule: a space as text between the parts. `spoken()` in `paymentLesson.test.tsx` checks the words in both modes |
| The tail of a speech bubble, drawn with borders, became a square in forced colors, because the browser painted its transparent sides too | Set `forced-color-adjust: none` on the tail and give only its visible side `CanvasText`. The sound bubbles of the fourth lesson had the same fault |
| Revealing the prediction started the workbench again and threw away what the learner had paid | A prediction can complete the workbench with `prepare`, such as adding the one object that is still missing. It starts again from `setup` only when that does not make the question fit |
| A sentence written for the first visit was wrong when the learner came back after adding the radio station | Let a sentence read the state that it describes, here `hasRadio` in [`player.ts`](../../apps/web/src/features/lessons/polymorphism/player.ts) |
| A mix-up said that the class of an object leads straight to its method, although lesson 5.1 shows the call climb through the classes. Another one said that Java and C# need the class itself to declare an interface | Read what the earlier lessons say about a topic before a new sentence touches it, and find a source for every language that a sentence names. The review of lesson 6.1 found both ([P13 and P14](../reviews/phase-2-polymorphism-review.md#computer-science-professor)) |
| The column beside the text had to hold five rows in both languages and both programming languages | Measure it at 1440 × 900 in English and Arabic, in _Real life_ and in _Developer_ with Python and TypeScript, before the layout is final |

### What the sixth lesson taught

Each of these cost time while the assembly laboratory was built.

| Trap | What to do |
| --- | --- |
| A whole that was just removed was drawn once more for its exit, with `position: absolute`, over a place that had already shrunk to its empty sign. It spilled over the team below | Let the leaving whole and the sign share one grid cell, so the place keeps its height until the next step |
| The prediction said that the house and the team stood again, while the workbench showed the work of the learner until the button was pressed | The prediction completes the workbench when its button is pressed. Let its text say what the button will do |
| A test found the rooms of the demolished house, which were still drawn for their exit and hidden from screen readers | Ask for roles, as a screen reader does, not for text |
| Safari does not focus a clicked button, so a test that clicked and asked for the focus failed in WebKit | Prove that the focus stays with the keyboard, in `keyboard.spec.ts` |
| A parity test passed with a broken `add`, because its runner asked `has` itself before it called `add` | Let the class decide: call the method whenever the page would, and compare the state before and after |
| Arabic agrees with each player: «ما زال» for Sam, «ما زالت» for Mia, the dual for two players and the feminine for two women. The English messages have no such forms | Give the message the player or the gender of the group, and choose with ICU `select`. The English message wraps the same value in a `select` with only `other`, because the dictionaries must use the same values |
| A table shows each object with the same fields, so a player shows the rooms and the players of the team as _does not apply_ | Accepted for now, because the fields are those of the code. It is long on a phone ([B-53](../product/backlog.md)) |
| Every lesson added about 0.5 KiB to the start page, because each outline came in a file of its own | Since [B-52](../product/backlog.md) a session takes its outline from `outlineOf` in the catalog, which brings all outlines in one file, and an outline adds less than 0.1 KiB. Still watch the room before each lesson: the start page had 161.8 of 170 KiB, and 162.1 after the seventh lesson ([B-61](../product/backlog.md#phase-2-core-concepts)) |

Found after the lesson was recorded:

| Trap | What to do |
| --- | --- |
| Nine documents that list the lessons one by one still ended with lesson 6.1, and one counted six engines instead of seven | Search for the previous lesson before the lesson is recorded, as step 7 of [adding a lesson](#adding-a-lesson) says |
| Storyboards 20 to 23 described lines between the team and its players, and leaving the team as `take`, which the laboratory never had | Compare each storyboard with the reference pictures and the engine before the lesson is recorded |
| No reference picture showed the kitchen that the house keeps, although its color and its mark are the whole change | Give every state that changes only how something looks a picture of its own |
| In the colors of the system, the browser paints a plate behind text. It cut the circles around the letters of the players | Give a letter in a small circle a line that fits inside it, and add each lesson to `forced-colors.spec.ts` |

### What the seventh lesson taught

Each of these cost time while the research laboratory was built.

| Trap | What to do |
| --- | --- |
| The stage set its columns inside its own container query. A container query never styles its own container, so the boards and the shelf would always have stood one above the other | Query the container and set the columns on an element inside it, as `.layout` in [`MemoryStage.module.scss`](../../apps/web/src/features/lessons/names-and-objects/MemoryStage.module.scss) does. Since B-57, [`styles.test.ts`](../../apps/web/test/styles.test.ts) refuses a rule inside a container query that styles the container itself, in every module |
| The arrows were missing after the first render. The layer measured in its layout effect, which runs before the ref of its parent is set | Let the layer measure the `parentElement` of its own element, as [`ArrowLayer.tsx`](../../apps/web/src/features/visualizer/ArrowLayer.tsx) does |
| An arrow ended beside a jar that had just arrived, 8 pixels too high. `getBoundingClientRect` includes the transform with which a part arrives, and the layer measured at the start of the movement | Measure the layout, whose offsets leave transforms out, as `laidOut` in [`ArrowLayer.tsx`](../../apps/web/src/features/visualizer/ArrowLayer.tsx) does. Found after the lesson reached `develop` (N19) |
| The labels never played their animation. A beat that is not defined as a custom property makes the whole `animation` shorthand invalid, and the browser drops it without a word | Set every beat that a part may use on the root of the stage with `atBeats`, also those that only some steps use |
| Inside a plural, ICU reads `#` as the count, so _object #{jar}_ said "object 12" for object 2 | Quote the sign, `'#'`. A test in [`i18n.test.ts`](../../apps/web/test/i18n.test.ts) refuses an unquoted `#` right before an argument |
| The two parts of the transfer step are two instances of its picture, so the second part did not show the correction made in the first, and a button that was disabled after its press lost the focus | Keep what both parts show in one store, like [`documents.ts`](../../apps/web/src/features/lessons/names-and-objects/documents.ts), let each part speak only of its own button, and keep the button enabled |
| A jar that left the shelf was narrower than the others, and the dashed border of its exit also dashed its lid | Give the leaving element `inline-size: 100%`, and let the animation change only the border of the jar |
| Python and TypeScript react to a request through a name that leads to nothing in different ways | Prove the reaction of each language in the parity test, and let the caption name it: an `AttributeError` while Python runs, errors 18047 and 2345 of the compiler before TypeScript runs |
| The accessible name of the board of the lab included its mark _Waits for the measurement_ | Name a group by its heading only, and keep a mark of its state outside the name |
| In the colors of the system, the label or board that refused and the labels that noticed a reading looked like all the others, because those colors have no amber and no green | Give them an outline in `Highlight`, and record the lesson in [`forced-colors.spec.ts`](../../tests/visual/forced-colors.spec.ts) |
| `getByText` found no statement in the code view, because the colored tokens split its text | Match the line with a function over its whole text |
| A test called `withPreferences` once more in its body, and nothing changed. The helper stores preferences only when none are stored, so the call of `beforeEach` wins | Put a test that needs other preferences into a `describe` of its own |

Found in the lessons before while this one was built:

| Trap | What to do |
| --- | --- |
| Lesson 7.1 has the container query of the first row above, and the library of its transfer step the instances of the fifth. Storyboard 24 no longer described the library as built | Repaired together in [B-57](../product/backlog.md#phase-2-core-concepts): the columns of its stage are `.layout`, and its library is one store, [`library.ts`](../../apps/web/src/features/lessons/object-relationships/library.ts) |
| When the columns of the stage moved into `.layout`, its reference pictures lost their frame and padding, because the tests took the stage as the parent of a part | Find a stage in one place, as `stage` of `AssemblyDriver` and `MemoryDriver` in [`app.ts`](../../tests/support/app.ts) does, and compare the size of a changed picture with the old one |
| Some texts of a lesson were shown as plain text, so five lessons showed backticks and stars, and in this one long code in such a text ran out of its line with large text | Show every sentence through `RichText`. Repaired on `fix/marks-in-lesson-texts`, and [`lesson.spec.ts`](../../tests/e2e/lesson.spec.ts) finds a mark on every page of every lesson |
| The TypeScript programs since lesson 3.1 showed their doc comments `/** … */` colored as code, because the tokenizer knew only `//` | Repaired in [B-58](../product/backlog.md#phase-2-core-concepts): the grammar in [`typescript.ts`](../../packages/language-adapters/src/typescript.ts) knows block comments. The code view colors one line at a time, so open and close each block comment on its line, as [`examples.test.ts`](../../packages/language-adapters/test/examples.test.ts) demands |
| In Arabic, «القارورة» stood at the end of one line and its number at the start of the next. The same can happen in every message that puts a number after a word | [B-59](../product/backlog.md#phase-2-core-concepts) |
| _Start the lesson over_ left the new example as the learner had left it: the stores of lessons 5.1 to 8.1 kept their state, and every picture of a transfer step kept what it holds for itself while the learner stayed on the step | Repaired in [B-63](../product/backlog.md#phase-2-core-concepts): make the store of a new example with `createTransferStore`. `TransferStep` mounts its pictures again with each round |
| The tests of the pictures numbered the new storyboards 24 to 26, and storyboard 24 existed already. The table of downloads still showed the texts of the interface as after the fifth lesson | Number the storyboards before the tests cite them, and copy the numbers of `pnpm i18n:report` when the lesson is recorded |

### What the third programming language taught

Each of these cost time while JavaScript was added to the seven lessons.

| Trap | What to do |
| --- | --- |
| The pictures of five lessons asked which language they showed and knew only Python and TypeScript. JavaScript would have shown `override` in lesson 6.1 and lost the semicolon of a statement in lesson 5.1 | Let each adapter spell the code that the pictures show, with `syntax` in [`language-adapter.ts`](../../packages/language-adapters/src/language-adapter.ts). No picture asks for the language |
| The code view left `extends`, `function`, `instanceof`, `of`, `override`, `protected`, `type` and `void` uncolored, although lessons 5.1 and 6.1 are about these words | Give each grammar the words that its programs use, and test the lines that teach them, as [`adapters.test.ts`](../../packages/language-adapters/test/adapters.test.ts) does |
| A sentence said that JavaScript can override every method. A subclass cannot replace a private method, whose name starts with `#` | Check every sentence about all members against the private ones. One line in Node.js shows it |
| Two texts of lesson 5.1 were wrong in every language: `brake` was said to change the speed through the helper, which it never calls, and the protection of the private fields was named only for `#speed`, although `#wheels` has it too | Read every sentence about the code next to the code once more when a language is added |
| JavaScript has no interface, so nothing would notice a comment that names a member the class does not have | Write the contract in the region `contract`, or in a short program in one line, `// Bulb, the contract: light(power) says …`. The parity test compares each with the interface of the same program in TypeScript |
| With the largest text on a phone, the third choice of the switch moved to a row of its own and stood alone at its start | Every row of a [segmented control](../design/design-system.md) fills it now |

### What the fourth programming language taught

Each of these cost time while Java was added to the seven lessons ([ADR 0026](../decisions/0026-java-compact-files-and-watched-classes.md)).

| Trap | What to do |
| --- | --- |
| Three texts said what happens while the program runs: the caption of the car that cannot load (5.1), the caption of the missing step (4.1), and the note that the balance "has a getter and no setter" (3.1). In Java the compiler refuses the program, so nothing runs, and the balance is a private field. The two captions were wrong for TypeScript as well, whose compiler refuses the same call: the concepts of both lessons said so, and the caption below the code said that the program stops | Give such a text a branch for each language in its `{language, select}`, and test the branch of the new language in the lesson test. Compare the branch of every language with the claims of the lesson, not only that of the new one |
| Ten labels in six lessons wrote the name of an object before its type, `name: Type`, which is how Python, TypeScript and JavaScript write it, but not Java. Four of them, the books and the players of lesson 7.1 and both documents of lesson 8.1, showed only in the final check: they were plain strings, and no test of those lessons chose Java | Write a typed name with `syntax.typedName` of the adapter, as `Truck truck` in Java. A relation after such a label names its class again: `Truck extends Vehicle`. Search the labels that are written as text too, such as `'own: Document'` or `{player}: Player` |
| Nine tables of tests listed the languages one by one and stopped at JavaScript. Five had a test of Java beside them. The other four, two in lesson 7.1, one in lesson 8.1 and the media player of lesson 6.1, never chose Java, nor did the narration of lesson 8.1, and the Java code of lesson 7.1 was the only one that no unit test loaded | Give every such table a row for the new language, or a test of its own beside it. Compare the coverage with that of the branch before: a loader that no test calls marks a lesson that no test opens in the new language |
| A message of the Java compiler is longer than every output of the other languages. It ran under the panel beside the code, and beyond the edge of a phone | Outputs wrap below their label. The accessibility test measures `samp` too, and opens the code step of every lesson in Java at 320 pixels |
| The classes of a transfer step sit in a compact source file, so their names are `Tickets$Ticket`, and reflection by the simple name finds nothing | Ask for the binary name. [`Watch.simpleName`](../../packages/language-adapters/test/java/Watch.java) turns it back for the answers |
| Java 25 lets a constructor set its own fields before `super(…)`, so a test that only knows which constructor ran first misses a field set too early | Record one ordered list of the fields that were set and the constructors that returned, as `Watch.parts` does |
| A JDK older than 25 refuses every compact source file with messages of its own | The tests name the JDK when a compilation fails. CI installs the build that the checks ran with |

### What the fifth programming language taught

Each of these cost time while C# was added to the seven lessons ([ADR 0028](../decisions/0028-csharp-top-level-programs-and-roslyn-watch.md)).

| Trap | What to do |
| --- | --- |
| Nine texts that all languages shared were false or misleading for C#. A property with `get` and `private set` is not "a getter without a setter" (3.1). A C# method replaces an inherited one only when the base class marks it `virtual` and the subclass writes `override`, otherwise the declared type decides (6.1). Every class derives from `object`, and a class lists an interface after the colon, like its base class (6.1 and 7.1) | Before a language is offered, read every shared text against it, the feedback of the quiz and the interview included, and give a text a variant where the language behaves differently. A rule that holds only for some methods, such as virtual ones, is such a case |
| A second reading by three AI agents, each with a part of the lessons, and a fourth that tried to refute each finding, confirmed 19 more findings, most of them texts that were false or too narrow, some of them in Java too. A `set` accessor may be `internal` (3.1), a `const` field belongs to the class (2.1), a subclass of a class that names an interface counts as that interface (4.1 and 6.1), a C# property has no field to call private (3.1 and 6.1), C# makes the rooms of 7.1 in the initial value of a field, not in a constructor, and an `int` variable holds its number instead of referring to an object (8.1) | Read every text a second time against the code and the specification of the new language, by somebody who tries to refute what the first reading accepted. Distrust _only_, _every_ and _in its constructor_, and try such a sentence with the compiler |
| Shared texts wrote `super` as a plain word, 19 in each language of lesson 5.1, and the concept, its English term and two labels were named after it | Write a keyword as code in a shared text, `` `super` ``, because only code is spelled for the language ([ADR 0027](../decisions/0027-names-spelled-for-the-language.md)). A term or a label that differs as a whole gets a variant |
| 111 texts of each language in lessons 4.1, 5.1, 6.1 and 7.1, 222 in all, wrote names of the code as words, about 150 in each language, most of them methods such as pay, honk and brew(), so C# read _the checkout calls pay_ beside its `Pay` | Write a name of the code as code in a sentence, `` `pay` ``, and leave the verb _to pay_ a word. Names of classes and objects stay words, but an interface is code, because C# writes it with `I`. Two tests of [`examples.test.ts`](../../packages/language-adapters/test/examples.test.ts) refuse such a word: every Latin word of an Arabic text that the manifest lists, and in English a name that Arabic writes as code but English does not |
| _Developer_ mode wrote names of the code as text: `measure` in the dictionary and `readings` in the pictures of 8.1, `checkout` in the dictionary of 6.1, `price` and `super` in the dictionary of 5.1, `honk` in its narration and `fare` in its tickets | Spell every name of code with the adapter, `member` or `syntax.superWord`, and give it to the message as a value |
| In Arabic, the list of languages and the message about code that could not be loaded showed `#C` | Show the name of a language with `isolate` from [`bidi.ts`](../../apps/web/src/i18n/bidi.ts), and write U+200E after `C#` in an Arabic text. The test of the dictionaries refuses a `C#` or `C++` without it, also in the lessons |
| C# sets the initial values of the fields of a subclass before the constructor of its base class runs ([§15.11.3](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/language-specification/classes#15113-instance-variable-initializers)), so the order that lesson 5.1 draws holds only because the classes of the vehicle family write no such value | Check every statement about an order of construction in the new language, and let the runner report when an initializer runs, as [`Instrument.cs`](../../packages/language-adapters/test/csharp/Instrument.cs) does |
| A member cannot have the name of its class ([CS0542](https://learn.microsoft.com/en-us/dotnet/csharp/misc/cs0542)), so `Checkout.checkout` of Java could not be kept | Compare the names of the classes and their members before the programs are written. C# has `Cashier.Checkout` |
| The helper of the tests built the compiler's tools again for every test file, in a new folder each time: 41 folders and 451 MB, until the disk was full | Build shared tools once, in a folder named after a hash of their sources, as `sharedFolder` in [`csharp.ts`](../../packages/language-adapters/test/csharp.ts) does |
| No journey and no test at 320 pixels chose the new language | Let two journeys end in it, and add it to the test of the code step at 320 pixels. Where a language shows one class at a time, check a line of the first file |
| The laboratory of lesson 6.1 adds a radio station with `playlist.add(new Radio())`, but the playlist of the program was an array in C# and the unchangeable `List.of` in Java, which throws on `add` | When a laboratory changes the data of a program, write the data so that the change works in every language: `List<Media>` in C#, `new ArrayList<>(List.of(…))` in Java |

### What the sources of B-68 taught

Each of these cost time while every page and section that the claims cite joined the sources of its lesson.

| Trap | What to do |
| --- | --- |
| A passage that sums up its page in our own words, or joins sentences from different places, cannot be found by a reader who opens the page. 35 older passages in six of the seven lessons still do not quote their pages word for word (B-69) | Copy every passage from its section, with `[…]` where words are left out, and compare it with the page as downloaded before the commit |
| A draft of the test, before the first commit of B-68, accepted a link to a section whenever a source held the whole page, and lesson 2.1 cited 15 sections of the Python tutorial, the data model and the TypeScript handbook, and one of MDN, through sources that stood for whole pages | Give each section that a row links a source with exactly its address. The content test refuses a link without one |
| A row that rested on the source of a claim of another lesson named that source only in words, as claim 13 of lesson 6.1 did, so a test that reads links could not see that lesson 6.1 lacked it | Link the section in every row that rests on it. The content test refuses a row that names the source of a claim of another lesson without a link |
| A passage that quotes one form of a construct does not back another: a constructor called through `super` says nothing about a method called through `super` | Read the passage against every part of its row, and quote the sentence that says each part |
| Texts gave several languages one rule, or left out part of the rule of their own. Lesson 5.1 explained the method lookup of TypeScript, JavaScript and Java in the words of the Python tutorial, and lesson 4.1 gave learners of Python, TypeScript and JavaScript one reason why private methods are no answer. The texts for Java and C# missed that a class also fits an interface through an interface that extends it, and that code inside an interface can call its private methods. The C# text of 2.1 said that `Speed` alone means `this.Speed` anywhere in the class, but C# gives it that meaning only where `this` is allowed, such as in methods, constructors and accessors | Try each rule in every language that a text is written for, with its compiler or interpreter, also for a text of one language, and give a language its own text where the rule differs |
| Names of sections hold long words, such as `@typing.runtime_checkable`, which widened the list of sources beyond a phone with large text | A list that shows names from the sources lets a word break that does not fit on a line by itself. The journeys of the page that adapts check it in three browsers |

## Translating a lesson

1. Copy `en.json` to `<locale>.json`, change `locale` and set `review.translation` to `ai-translated`. It becomes `human-reviewed` only when a bilingual person has read the text.
2. Translate the texts only. Ids, the order of options and the correct answers have to stay the same. A test compares the structure of all languages.
3. Translate every variant of a text for the programming languages. A text that has variants in English has the same variants in every language.
4. Give every concept the term used in textbooks of that language and keep `englishTerm`.
5. Do not translate code, names of variables or program output.
6. Read it aloud once without looking at the English. Sentences that only make sense beside the original need to be rewritten.

How a new language is switched on is described in [internationalization](../architecture/internationalization.md).
