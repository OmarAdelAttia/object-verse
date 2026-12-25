# Report of phase 2: the lesson _Object relationships_

**In short:** Learners can now take two wholes apart in nine steps. A house makes its three rooms when it is built, and a team is put together from three players who were there before it. When the house is demolished, its rooms go with it, because nothing else had them. When the team is dissolved, Mia, Sam and Lea stay on the bench. In _Developer_ mode the same moment is reachability: after `house = None`, nothing reaches the house, and only the house reached its rooms, while `mia`, `sam` and `lea` still reach the players. A book with its pages and a library with its books are the new example. The lesson runs in English and Arabic, with the keyboard alone and without movement, and its classes in Python and TypeScript behave exactly like the animation. All automated checks pass, among them 977 unit and component tests, 449 browser tests and 121 reference pictures on each platform. The review found five medium defects and repaired all of them, among them a whole that spilled over its neighbor while it faded, a prediction that described a state before its button made it, and Arabic captions that did not agree with their players. No person has reviewed the lesson.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | Continue phase 2 in the planned order, with object relationships after polymorphism | Done as lesson 7.1: nine steps of about 20 minutes, a house that makes its rooms, a team put together from players, both removed, a house that keeps its kitchen, a player who leaves and joins, a book and a library as the new example, seven terms, seven quiz questions and three interview questions | [Storyboards 20 to 24](../animations/storyboards.md#storyboards-of-version-06), [backlog B-15](../product/backlog.md) |
| 2 | Improve what exists along the way | The shared statements write names that point to nothing and objects handed over by name, the buttons of developer mode and the code panel share one statement for each request, and two repairs came first on branches of their own: code on buttons with large text (B-50) and code lines that break in the right places (B-35) | [Review](phase-2-object-relationships-review.md) |
| 3 | Keep the teaching quality: no programming needed, real examples, misconceptions, sources | Kept. Each of the seven terms has a mix-up, the lesson says where the comparison with a house and a team ends, and the table of claims lists 12 statements, 8 of them with a source whose passage was read, 3 checked by running code and 1 open for a reviewer. The UML specification could not be read, so no claim cites it | [Claims and sources](../curriculum/claims-and-sources.md#lesson-71-object-relationships) |
| 4 | Work in `feature/*` branches with small commits, push, check CI, and merge into `main` only after the checks | Followed. The lesson is built on `feature/relationships-lesson`, in commits of their own for the shared statements, the rules, the programs, the content, the page, the tests, the pictures and the documents | [Results](#results) |
| 5 | Lower no limit, keep the Lighthouse problem documented, and bypass no rule of the supply chain | Kept. Coverage thresholds, budgets and rules are unchanged. pnpm still refuses Lighthouse 13.9.1, and nothing overrides that | [Lighthouse](../performance/budgets-and-results.md#lighthouse) |
| 6 | Invent no review, feedback, result or measurement | Kept. Reviews by people are pending | [Known limits](#known-limits) |

## Decisions

No new decision record. The laboratory follows five that exist: rules in a package without screen code ([0003](../decisions/0003-simulation-engine.md)), frozen snapshots for time travel ([0004](../decisions/0004-timeline.md)), programs that are shown and not run ([0011](../decisions/0011-no-code-execution.md)), movement in CSS that the recorded step starts ([0015](../decisions/0015-animation.md)) and one page for all lessons ([0016](../decisions/0016-lesson-architecture.md)).

1. **Who makes the parts decides.** The house makes its rooms in its constructor, and the team receives its players as a parameter. That one difference is what goes with the whole, in the picture and in the code.
2. **Reachability instead of deletion.** Python and TypeScript destroy no object on command. The lesson shows a name that points to nothing, and the parts that nothing reaches any more. It does not claim what UML says about deleting the parts of a composite, because that passage could not be read.
3. **A refusal of the class, not of the language.** The house keeps its rooms because `House` offers no method that hands one out. The lesson says so, and does not claim that a part can never leave its whole.
4. **Lesson 7.1 introduces aggregation and composition.** The plan had them in lesson 7.2. Removing a whole is the experience of the module and needs both, so 7.2 now goes deeper into ownership ([curriculum](../curriculum/curriculum.md#module-7-object-relationships)).
5. **One button for each whole.** _Build the house_ becomes _Demolish the house_ on the same button, so the focus never gets lost when a whole comes or goes.

## Files

What the commits of the lesson contain, counted by `git status` before them, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 41: the rules of the laboratory with their code, their sentences and their test (4), the programs in Python and TypeScript with their list (13), the parity test with its runner (2), the outline, texts and sources of the lesson (4), its folder in the app (12), the texts of its pictures (2), its tests (2: the components and the journey), and this report with its review (2) |
| Reference pictures | 28 new and 18 changed, half of each for macOS and for Linux |
| Changed | 39: documents (21), tests (8), the curriculum (3), the language adapters (2), the engine (2), the texts of the interface (2) and the types of the dictionaries (1) |
| Deleted | None |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173/en/learn/object-relationships
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)).

## Results

Complete run on December 25, 2026, on one Mac with an Apple processor, macOS, Node 24.18. The pictures for Linux were made and compared in the pinned container of CI, in a Linux machine on the same Mac.

**After the commit,** on December 25, 2026: types, unit tests and the check of the documents passed at each of the six commits of the lesson alone. CI then passed all six jobs on GitHub for the last commit, `72d5eb7`, on `feature/relationships-lesson`, on `develop` and on `main`, including the comparison of the 121 Linux pictures on GitHub's arm64 runner. A fresh clone of `main` from GitHub then passed `pnpm install --frozen-lockfile`, `pnpm verify`, `pnpm test:visual` and `pnpm audit` on the Mac, with the same numbers as below. A first try did not count: the clone broke off, and the checks ran in the working copy instead.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Documents | `pnpm docs:check` | 74 documents, every link and every quotation right |
| Code rules | `pnpm lint`, `pnpm lint:styles` | Passed, no warning |
| Types | `pnpm typecheck` | Passed, five projects and the examples |
| Unit and component tests | `pnpm test:coverage` | 977 of 977 passed, in 42 files |
| Translations | `pnpm i18n:report` | Passed: every key in both languages |
| Browser tests | `pnpm test:e2e` | 449 passed, 88 skipped on purpose, in 3.8 minutes |
| Budgets | `pnpm budget` | 13 of 13 passed |
| Pictures on macOS | `pnpm test:visual` | 67 of 67 passed, 121 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux --update` | 121 pictures made in the container of CI after the last change of an Arabic caption, each new and changed one looked at. CI compares them on GitHub's arm64 runner |
| Known vulnerabilities | `pnpm audit`, `pnpm audit deprecations` | None, and no deprecated package |
| Secrets | gitleaks 8.30.1 over the 80 new and changed text files | None |

**A complete run failed once, because the Mac was overloaded.** With a load average of 39, the browser tests took 52.9 minutes instead of about four, and 19 of them, also of older lessons such as the vehicles and two tabs, stopped after 5.2 minutes. The repeat with less load passed. A run before it stopped at a rule of the linter in the parity test, which was repaired. Compared with `develop` before this lesson, the unit and component tests grew from 883 to 977, the browser tests from 395 to 449, the budget tests from 11 to 13 and the picture tests from 59 to 67.

### Coverage

|            | Before the lesson | Now                     |
| ---------- | ----------------- | ----------------------- |
| Statements | 99.12%            | 99.16% (3,201 of 3,228) |
| Branches   | 97.38%            | 97.41% (2,408 of 2,472) |
| Functions  | 99.38%            | 99.42% (1,044 of 1,050) |
| Lines      | 99.64%            | 99.67% (2,768 of 2,777) |

Before the components got their own test, `assemblyLesson.test.tsx`, the lines stood at 94.2%. The thresholds would have passed, but no earlier lesson went without such a test, so it was written.

### Speed

| Measure | Before the lesson | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 163.3 KiB | 164.3 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 164.7 KiB | 165.7 KiB | Same |
| Everything on the start page, English | 258.5 KiB | 259.7 KiB | 1,024 KiB |
| Scripts that _Object relationships_ adds, English | – | 27.3 KiB | 150 KiB |
| Lighthouse, four categories | Not measured since the stabilization milestone | Not measured | 95, 100, 95, 95 |

The column _Before the lesson_ is `develop` with B-35. The laboratory is the smallest lesson. Opened directly by a link, it needs 277.4 KiB in English and 366.8 KiB in Arabic ([all measurements](../performance/budgets-and-results.md)).

### Pictures

121 pictures for each platform. Of them, 14 are new: the laboratory on a phone and a desktop, in dark Arabic on a phone, in developer mode, the library, four frames of the house that is demolished, three of the team that is dissolved and two of the house with reduced movement. Nine changed, because the start page and the roadmap name six open lessons: the start page at three sizes and in dark Arabic at two, the roadmap at three sizes, and the next page of the loading test. Each new and changed picture was looked at on both platforms. The frames showed one defect before they were kept (R2 of the [review](phase-2-object-relationships-review.md)).

## Review of the code

The [review](phase-2-object-relationships-review.md) went through the lesson from the points of view of the last one. It found no critical and no high defect. The medium ones are a whole that spilled over its neighbor while it faded, a prediction that described a state before its button made it, Arabic captions that did not agree with their players, a parity test that could not see the rules of the team, and a sentence that said more about TypeScript than is true. All five are repaired. The room on the start page stayed open as a risk and was repaired afterwards with B-52. This was a **self-review**. A review by another developer is pending. Five low findings that it missed came up afterwards, on December 25, and were repaired with B-56: two missing reference pictures, circles cut in the colors of the system, storyboards that did not match the laboratory, and the lesson missing in the manual checklists, the demo script and nine lists of lessons.

## Reviews by people

None. The academic package has [twelve questions](../curriculum/review-academic.md#lesson-71-object-relationships), and the [translation review](../curriculum/review-translation-ar.md) has twelve new terms and five more uncertain points. Both wait for the owner to find reviewers.

## Known limits

- The definitions rest on a reference for UML class diagrams by Microsoft. The UML specification itself stays unread, because omg.org refuses automated access. A copy from the owner would let a reviewer check it.
- On a phone, the state table lists every field for every object, so it is long (B-53). Generated lists of names in English write a comma before the last item, unlike the lesson texts (B-54).
- The start page loaded the outline of every open lesson and had 5.7 KiB of room left to our own limit (B-52). That was repaired afterwards with B-52: all outlines arrive in one file, and the start page has 8.2 KiB of room.
- Lighthouse was not run for the lessons since the stabilization milestone, because pnpm refuses version 13.9.1 for a trust downgrade of one of its dependencies.
- One statement waits for the reviewer: that in code an aggregation often looks like a plain association.

## What remains

Lessons 7.2 to 7.4 (B-55), the memory visualizer (B-16), modules and lessons in the left panel together with buttons that stay below the caption (B-19, B-39), and the items above.

## Recommended next phase

**The memory visualizer (B-16), for module 8.** It continues where this lesson stops: names that point to objects, objects that nothing reaches, and what a copy of a reference does. Start from the [outline](../animations/storyboards.md#outlines-of-the-planned-experiences) and from [what the sixth lesson taught](../curriculum/lesson-format.md#what-the-sixth-lesson-taught). Before it, B-52 should give the start page room, because module 8 adds another outline.
