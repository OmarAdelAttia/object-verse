# Report of phase 2: the lesson _Names and objects_

**In short:** Learners can now see what a variable holds, in nine steps. In a research laboratory, labels hang on a board and point to jars on a shelf. A second label can point to the same jar, and a reading added through one label shows through the other, because there is only one jar. A label that moves to a new sample leaves its jar to the other labels, and a jar that no label points to any more can never be found again, so the lab clears it away. A measurement brings a board of its own, whose label points to the same jar, and the board goes with its label when the measurement is finished. In _Developer_ mode the same moments are names, references, frames and reachability: `backup = today` binds a second name and copies nothing, `today = Sample()` binds the name to a new object and leaves the old one as it was, and `measure(today)` runs in a frame of its own. A shared document with a link and a copy is the new example. The lesson runs in English and Arabic, with the keyboard alone and without movement, and its classes behave like the picture in Python and TypeScript, also in the step in which CPython frees a sample.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Continue phase 2 in the planned order, with memory after object relationships | Done as lesson 8.1, the first part of the memory visualizer: nine steps of about 20 minutes, two labels on one jar, a label that moves, a jar that nobody can find, a measurement on a board of its own, a refusal through a label without a jar, a shared document as the new example, nine terms, seven quiz questions and three interview questions | [Storyboards 25 to 29](../animations/storyboards.md#storyboards-of-version-07), [backlog B-16](../product/backlog.md#phase-2-core-concepts) |
| 2 | Improve what exists along the way | A shared `ArrowLayer` for the arrows of module 8, measured on the page ([ADR 0021](../decisions/0021-arrows-measured-from-the-page.md)). The shared statements write a second name for a name that exists already. A test refuses the sign `#` where ICU reads it as a count. Every sentence of a lesson shows code and bold instead of their marks, which five lessons did not, repaired on a branch of its own before this lesson. Gaps in the documents of lesson 7.1 are closed, and the other defects that this lesson found in earlier ones are in the backlog (B-57 to B-61) | [Review](phase-2-names-and-objects-review.md) |
| 3 | Keep the teaching quality: no programming needed, real examples, misconceptions, sources | Kept. Each of the nine terms has a mix-up, the lesson says where the comparison with labels and jars ends, and the table of claims lists 16 statements, 12 of them with a source whose passage was read and 4 checked by running code. Five simplifications are named | [Claims and sources](../curriculum/claims-and-sources.md#lesson-81-names-and-objects) |
| 4 | Work in `feature/*` branches with small commits, push, check CI, and merge into `main` only after the checks | Followed. The repair of the marks came first, on `fix/marks-in-lesson-texts`. The lesson is built on `feature/memory-visualizer` on top of it, in commits of their own for the language adapters, the rules, the lesson, the parity test, the pictures and the documents | [Results](#results) |
| 5 | Lower no limit, keep the Lighthouse problem documented, and bypass no rule of the supply chain | Kept. Coverage thresholds, budgets and rules are unchanged. When the lesson was recorded, pnpm still refused Lighthouse 13.9.1, and nothing overrides that | [Lighthouse](../performance/budgets-and-results.md#lighthouse) |
| 6 | Invent no review, feedback, result or measurement | Kept. Reviews by people are pending | [Known limits](#known-limits) |

## Decisions

One new decision record, [0021](../decisions/0021-arrows-measured-from-the-page.md): the arrows are measured on the page, because their ends move with the size of the text, the window and the direction of writing. The laboratory follows five records that exist: rules in a package without screen code ([0003](../decisions/0003-simulation-engine.md)), frozen snapshots for time travel ([0004](../decisions/0004-timeline.md)), programs that are shown and not run ([0011](../decisions/0011-no-code-execution.md)), movement in CSS that the recorded step starts ([0015](../decisions/0015-animation.md)) and one page for all lessons ([0016](../decisions/0016-lesson-architecture.md)).

1. **Labels, not boxes.** A box that holds a value would teach the misconception the lesson is about: that a variable contains its object. A label points to a jar, a jar does not know its labels, and two labels on one jar are one jar.
2. **Stack and heap as a model.** The boards and the shelf follow the model that the sources describe. The lesson says that Python and TypeScript promise no place, and it shows no addresses.
3. **A jar that nobody reaches goes at once.** CPython frees most such objects at once, a JavaScript engine when its collector runs. The picture clears the jar in the same step in both languages, and the caption names the difference.
4. **One call already.** The plan gave a parameter to lesson 8.2 and reachability to lesson 8.4. Lesson 8.1 shows one call and one jar that nothing reaches, because without them a name is only half explained. `measure` never binds its parameter to another object, which lesson 8.2 will do ([curriculum](../curriculum/curriculum.md#module-8-memory-and-object-lifecycle)).
5. **The lab waits for its measurement.** While `measure` runs, every request of the lab is refused, so a frame can only end by returning, as on a real call stack.

## Files

What the commits of the lesson contain, counted by `git status` before them, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 47: the rules of the laboratory with their code, their sentences and their test (4), the programs in Python and TypeScript with their list (13), the parity test with its runner (2), the outline, texts and sources of the lesson (4), its folder in the app (14), the shared arrow layer with its styles (2), the texts of its pictures (2), its tests (3: the components, the arrows and the journey), the decision record, and this report with its review (3) |
| Reference pictures | 40 new and 20 changed, half of each for macOS and for Linux |
| Changed | 44: documents (25), tests (10), the curriculum (3), the engine (2), the texts of the interface (2), the language adapters (1) and the types of the dictionaries (1) |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/names-and-objects
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)).

## Results

Complete run on December 25, 2026, on one Mac with an Apple processor, macOS, Node 24.18. The pictures for Linux were made and compared in the pinned container of CI, in a Linux machine on the same Mac.

**After the commit,** on December 25, 2026: types, unit tests and the check of the documents passed at each of the six commits of the lesson alone. The first try of that check found the documents wrong at three of them, because the quotation of the dictionary types in `internationalization.md` had stayed in the commit of the documents, so it moved into the commit of the lesson before anything was pushed. CI then passed all six jobs on GitHub for the last commit, `e17ecb1`, on `feature/memory-visualizer`, on `develop` and on `main`, including the comparison of the 143 Linux pictures on GitHub's arm64 runner. A fresh clone of that commit from GitHub passed `pnpm install --frozen-lockfile`, `pnpm verify`, `pnpm test:visual` and `pnpm audit` on the Mac, with the same counts as below, and changed no file.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Documents | `pnpm docs:check` | 77 documents, every link and every quotation right |
| Code rules | `pnpm lint`, `pnpm lint:styles` | Passed, no warning |
| Types | `pnpm typecheck` | Passed, five projects and the examples |
| Unit and component tests | `pnpm test:coverage` | 1,090 of 1,090 passed, in 46 files |
| Translations | `pnpm i18n:report` | Passed: all 688 texts of the interface in both languages, and all seven lessons |
| Browser tests | `pnpm test:e2e` | 558 passed, 156 skipped on purpose, in 5.5 minutes |
| Budgets | `pnpm budget` | 15 of 15 passed |
| Pictures on macOS | `pnpm test:visual` | 80 of 80 passed, 143 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux --update` | 143 pictures made in the container of CI, each new and changed one looked at. CI compares them on GitHub's arm64 runner |
| Known vulnerabilities | `pnpm audit`, `pnpm audit deprecations` | None, and no deprecated package |
| Secrets | gitleaks 8.30.1 over the 91 new and changed text files | None |

**Three complete runs failed before this one, each for a reason of its own.** The first stopped at the unit tests, because the test of the roadmap still expected six open lessons (N7). In the second, 26 of the 530 browser tests that ran failed: long code in four texts of the lesson ran out of its line with large text, in both languages and all three browsers (N16), and the journey asked for the focus after a click, which fails in WebKit (N17). The third stopped at the check of the documents, because the report that three documents link to was not written yet. After the complete run, five unit tests were added (N18), and formatting, documents, code rules, types and the unit tests with coverage ran again; the numbers above are those of that run. Compared with `develop` before the repair of the marks and this lesson, the unit and component tests grew from 977 to 1,090, the browser tests from 449 to 558 passed, the budget tests from 13 to 15 and the picture tests from 69 to 80. The repair brought one of the unit tests and 24 of the browser tests, which run in Chromium only.

### Coverage

|            | Before the lesson | Now                     |
| ---------- | ----------------- | ----------------------- |
| Statements | 99.16%            | 99.19% (3,594 of 3,623) |
| Branches   | 97.41%            | 97.38% (2,793 of 2,868) |
| Functions  | 99.42%            | 99.39% (1,153 of 1,160) |
| Lines      | 99.67%            | 99.71% (3,104 of 3,113) |

Before the arrows and the state table of _Developer_ got their tests (N18), the lines stood at 99.38% and the branches at 96.65%. The thresholds would have passed, but both parts are behavior that a learner meets, so the tests were written.

### Accessibility

- **Automatic:** axe finds no violation on any page, in both languages and themes, nor in the states of the laboratory that only appear after an action: a refused reading, two labels on one jar, a measurement with a lab that waits, a jar that nobody can find, developer mode with its code and its state, and the link and the copy of the document.
- **Large text:** Every step of the lesson passes with text twice the usual size on a phone and with wider spacing, in _Real life_ and in _Developer_. Before the repair of the marks, long code in four texts of the code step and the terms ran out of its line (N16 of the [review](phase-2-names-and-objects-review.md)).
- **Screen readers:** Every label says in words which jar it points to, so the arrows are hidden from screen readers. A jar or a board that just went is drawn once more for its exit, hidden from screen readers, which hear the caption instead. The state table lists the labels of both boards with the jar each points to, and the samples with their readings.
- **Keyboard:** The labels, a measurement and the documents can be used without a pointer, in three browsers. Every label keeps its five buttons, so the focus stays on the button that was pressed, and the button that starts a measurement finishes it in the same place.
- **Reduced movement:** The beats of a measurement fade in the same order without arriving from above. Two reference frames check this.
- **High contrast:** A new reference picture takes the laboratory in Firefox with replaced colors. A label or a board that refused, and the labels that notice a reading, get an outline in `Highlight`, because those colors have no amber and no green.
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) now contain a path through the laboratory.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | Before the lesson | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 161.8 KiB | 162.1 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 163.2 KiB | 163.4 KiB | Same |
| Everything on the start page, English | 257.2 KiB | 257.5 KiB | 1,024 KiB |
| Scripts that _Names and objects_ adds, English | – | 33.0 KiB | 150 KiB |
| Lighthouse, four categories | Not measured since the stabilization milestone | Not measured | 95, 100, 95, 95 |

The column _Before the lesson_ is `develop` with B-56 and the repair of the marks, which left the start page as it was and added 49 compressed bytes to the code that all lessons share. The start page grew by 255 compressed bytes: 146 in the router and the loaders of `index`, 77 for the outline in the catalog and 30 for the texts (B-61). The research laboratory needs 57 percent of the workshop. Opened directly by a link, it needs 281.3 KiB in English and 370.9 KiB in Arabic ([all measurements](../performance/budgets-and-results.md)).

### Pictures

143 pictures for each platform. Of them, 20 are new: the laboratory on a phone and a desktop, in dark Arabic on a phone and in developer mode, the shared documents, a refused reading, the laboratory in the colors of the system, and 13 timed frames of storyboards 25 to 27, two of them with reduced movement. Ten changed, because the start page, the roadmap, the loading page and the settings name seven open lessons: the start page at three sizes and in dark Arabic at two, the roadmap at three sizes, the next page of the loading test and the settings. Each new and changed picture was looked at on both platforms. The frames showed two defects before they were kept (N3 and N4 of the [review](phase-2-names-and-objects-review.md)). The repair of the marks changed no picture.

## Review of the code

The [review](phase-2-names-and-objects-review.md) went through the lesson from the points of view of the last one. It found no critical and no high defect. The two medium ones are a stage whose columns never applied, because a container query never styles its own container, and texts that showed their marks for code and bold as characters, which in this lesson also cut off long code with large text. Both are repaired, the second on a branch of its own before the lesson, because five earlier lessons had it too. One medium risk stays open: the start page grows by about 0.25 KiB with each lesson (B-61). Of sixteen low findings, fourteen are repaired and two stay open on branches of their own (B-58, B-59). One of the repaired ones, arrows that ended beside a part that had just arrived (N19), was found after the lesson reached `develop` and repaired on `fix/arrows-at-rest`. This was a **self-review**. A review by another developer is pending.

## Reviews by people

None. The academic package has [twelve questions](../curriculum/review-academic.md#lesson-81-names-and-objects), and the [translation review](../curriculum/review-translation-ar.md) has nine new rows of terms and six more uncertain points. Both wait for the owner to find reviewers.

## Known limits

- The laboratory simplifies five things on purpose, each named in the [claims](../curriculum/claims-and-sources.md#lesson-81-names-and-objects): the readings drawn inside the jar, a jar that goes in the same step in which no label reaches it, numbered objects, two frames at most, and a `measure` that never binds its parameter to another object.
- The boards and the shelf are a model of the stack and the heap. Python and TypeScript promise no place for an object, and the lesson shows no addresses.
- In Arabic, a word and its number can stand on two lines, such as «القارورة» and its number on a phone (B-59). In _Developer_, the doc comments of the TypeScript programs are colored as code (B-58).
- The start page grows by about 0.25 KiB of script with each lesson. About 30 more lessons fit below our own limit of 170 KiB, and the curriculum plans 64 more (B-61).
- Lighthouse was not run for the lessons since the stabilization milestone. pnpm refuses version 13.9.1, because `chromium-bidi` 157.0.8090-0, which comes through `puppeteer-core` 26.3.0, shows a trust downgrade that pnpm rates as a possible takeover of the package. It was checked again for this lesson, and nothing overrides the rule ([Lighthouse](../performance/budgets-and-results.md#lighthouse)).
- The programs exist in Python and TypeScript only. The other languages of the brief come with B-17.

## What remains

Lessons 8.2 to 8.5 (B-62), the follow-up of lesson 7.1 (B-57), doc comments in TypeScript (B-58), a word and its number on one line (B-59), the moved sources (B-60), room on the start page for every planned lesson (B-61), the other programming languages (B-17), practical exercises (B-18), modules and lessons in the left panel together with buttons that stay below the caption (B-19, B-39), and the lessons 3.2 to 7.4 (B-36, B-37, B-48, B-51, B-55).

## Recommended next phase

**The follow-up of lesson 7.1 (B-57), then B-58 and B-59, each on a branch `fix/<name>`, then B-17.** B-57 repairs in lesson 7.1 the container query and the shared state of the transfer step that this lesson found, and brings storyboard 24 in line with the library as built, together with its pictures on both platforms. B-58 and B-59 change the pictures and the texts of every lesson, so each comes alone. B-17 then adds the other languages of the brief, which every later lesson needs. Read [what the seventh lesson taught](../curriculum/lesson-format.md#what-the-seventh-lesson-taught) first.
