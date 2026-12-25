# Progress

The state at the end of the last session. Whoever continues reads this page first and replaces it at the end. History belongs in the [changelog](CHANGELOG.md).

**Last session:** December 21, 22, 24 and 25, 2026

## Where we are

| Phase | State |
| --- | --- |
| 0 Discovery and architecture | Done |
| 1 First lesson | Built, checked automatically, reviewed by AI. **Reviews by people are pending** |
| Stabilization milestone | Done: one lesson page for all lessons, tabs that merge their progress, ESLint 10, room in the script budget, pictures for Linux ([report](docs/reviews/stabilization-report.md)) |
| 2 Core concepts | **In progress.** Lesson 3.1 _Encapsulation_, lesson 4.1 _Abstraction_, lesson 5.1 _Inheritance_, lesson 6.1 _Polymorphism_, lesson 7.1 _Object relationships_ and lesson 8.1 _Names and objects_ are built, checked automatically and reviewed by AI ([report of 3.1](docs/reviews/phase-2-encapsulation-report.md), [report of 4.1](docs/reviews/phase-2-abstraction-report.md), [report of 5.1](docs/reviews/phase-2-inheritance-report.md), [report of 6.1](docs/reviews/phase-2-polymorphism-report.md), [report of 7.1](docs/reviews/phase-2-object-relationships-report.md), [report of 8.1](docs/reviews/phase-2-names-and-objects-report.md)). **Reviews by people are pending.** Lessons 8.2 to 8.5 and the other lessons of modules 3 to 7 have not started |

The app runs, and the lessons _Classes and objects_, _Encapsulation_, _Abstraction_, _Inheritance_, _Polymorphism_, _Object relationships_ and _Names and objects_ can be completed in English and Arabic. Nothing in them is a placeholder. Since December 25, 2026 the state table gives each object a table of its own when the columns do not fit, as with three vehicles on a phone (B-49, [ADR 0020](docs/decisions/0020-state-table-layout.md)), code on buttons stays inside the button with large text in _Developer_ mode (B-50), and highlighted code lines break at a dot or after an opening parenthesis, never inside a number (B-35). The start page loads the outlines of all lessons in one file, which leaves it room for the lessons to come (B-52). Lesson 7.1 has reference pictures of the kitchen that the house keeps and of its colors of the system, and the manual checklists and the demo script include it (B-56). Its plot and its team stand side by side when the picture is wide enough, and both parts of its new example show one library (B-57). In _Developer_ mode the doc comments of the TypeScript programs look like comments, not like code (B-58). Every sentence of a lesson shows code and bold instead of their marks, which five lessons did not (N16 of the [review of lesson 8.1](docs/reviews/phase-2-names-and-objects-review.md#senior-frontend-engineer)). Lesson 8.1 shows names as labels that point to jars, with arrows measured on the page ([ADR 0021](docs/decisions/0021-arrows-measured-from-the-page.md)). The app is not hosted anywhere.

**Git:** The repository is on GitHub and public. `main` holds what is finished, `develop` collects work, and each feature or fix gets a branch of its own ([how](CONTRIBUTING.md#a-change-from-start-to-end)). Since December 22, 2026 the owner allows pushes of finished milestones. On that day the two commits of the first push were replaced, with the owner's permission, by one that follows Conventional Commits, and they are kept as the tag `backup/first-push-2026-12-21` ([guide](docs/deployment/github.md#creating-the-repository)). Lesson 5.1 was built on `feature/inheritance-lesson` and reached `develop` and `main` on December 24, 2026, each time after CI passed all six jobs. B-49 followed on December 25 in the same way. Lesson 6.1 was built on `feature/polymorphism-lesson` on December 24 and 25 and reached `develop` and `main` on December 25 in the same way. B-50 was made on `fix/code-in-buttons` and B-35 on `fix/statement-breaks` the same day, and both reached `develop` and `main` in the same way. A fresh clone of `main` with both passed every local check in a second attempt; the first failed while the Mac ran out of memory, with a unit test that stood still for 475 seconds and five picture tests that lost their browser. Lesson 7.1 was built on `feature/relationships-lesson` on December 25 and reached `develop` and `main` the same day in the same way, and a fresh clone of `main` passed every local check. The repair of the marks was made on `fix/marks-in-lesson-texts` on December 25 and reached `develop` and `main` the same day, each time after CI passed all six jobs. Lesson 8.1 was built on `feature/memory-visualizer` on top of it on December 25 and reached `develop` and `main` the same day in the same way, and a fresh clone of it from GitHub passed every local check. The record of those checks and the repair of the arrows (N19) followed on `fix/arrows-at-rest`, and B-57 on `fix/relationships-stage-columns` on top of them, the same day, and both reached `develop` and `main` in the same way. B-58 followed on `fix/block-comments` on top of B-57 and goes to `develop` and `main` in the same way.

## Last complete check

December 25, 2026, with B-58 on top of B-57, all green on one Mac. The two pictures that changed were made for Linux in the container of CI. CI passed all six jobs for the repair of the arrows and for B-57, each on its branch, on `develop` and on `main`.

| Check | Result |
| --- | --- |
| Formatting, documents, code rules, types | Passed. 77 documents, no lint error or warning, five projects |
| Unit and component tests | 1,169 passed, 99.7% of all lines, 97.5% of all branches. The tests of the grammar and of the block comments add 8 |
| Journeys in three browsers | 558 passed, 156 skipped on purpose |
| Budgets | 15 passed. The start page has 162.1 KiB of script, and 163.5 KiB in Arabic, 0.1 KiB more, because it colors code with the grammar of TypeScript too ([sizes](docs/performance/budgets-and-results.md#downloads)) |
| Pictures | 80 tests passed on macOS, 143 pictures, of which 2 changed and were looked at. The 143 for Linux were made in the container |
| `pnpm audit` | No known vulnerability, no deprecated package |

Details: N15 of the [review of lesson 8.1](docs/reviews/phase-2-names-and-objects-review.md#translation), R20 to R22 of the [review of lesson 7.1](docs/reviews/phase-2-object-relationships-review.md#found-after-the-review), and the [report of the lesson _Names and objects_](docs/reviews/phase-2-names-and-objects-report.md#results) for the rest. Lighthouse was not run for the bank, the coffee machines, the vehicles, the checkout, the assembly laboratory and the research laboratory, because pnpm refused to install versions 13.9.0 and 13.9.1, also when checked again on December 25 for lesson 8.1 and for B-57. For B-58 no newer version existed, and the rule that refused them stays ([why](docs/performance/budgets-and-results.md#lighthouse)).

## Waiting for the owner

| # | What | Why it matters |
| --- | --- | --- |
| 1 | Make the settings on GitHub | No rule protects `main` yet, and private vulnerability reporting and the dependency graph are off. The [list](docs/deployment/github.md#settings-after-the-first-push) has nine settings. The manual run of CI is also left ([first run](docs/deployment/github.md#the-first-run)) |
| 2 | Choose a license | Without it nobody else may use or improve the project (B-07) |
| 3 | Find an instructor and a bilingual reader | The texts of the seven lessons are drafts until then. The packages cover lessons 2.1, 3.1, 4.1, 5.1, 6.1, 7.1 and 8.1 (B-03) |
| 4 | Try a screen reader and a real phone | Automatic checks cannot do that. The [checklists](docs/accessibility/manual-checklists.md) now include the bank, the coffee machines, the vehicles, the checkout, the house and the team, and the labels and the jars (B-04) |
| 5 | Decide about the test with students | It needs permission first (B-05) |
| 6 | Tidy the Figma file | Five old frames to delete, ten frames to rename, two texts to correct. The bank, the coffee machines, the vehicles, the checkout, the assembly laboratory and the research laboratory are not in the file. [List](docs/design/figma-handoff.md#still-to-do-by-hand) |
| 7 | If you can, put a copy of the UML 2.5.1 specification into the project | omg.org refuses automated access, so no claim of module 7 can cite UML itself. With a copy, a reviewer could check what UML says about the parts of a composite. Optional |

## Next step

The owner set the order on December 22, 2026: inheritance, polymorphism, object relationships and memory, then the rest of phase 2. Inheritance, polymorphism, object relationships and the first lesson of memory are done.

1. **B-63** on `fix/fresh-example-after-start-over`: _Start the lesson over_ also undoes what the learner changed in the new example of lessons 5.1 to 8.1. It comes before B-59, because it repairs a function and belongs to the phase (priority 2), while B-59 repairs the look (priority 3).
2. **B-59** on `fix/numbers-stay-with-words`: a word and its number on one line. It changes the texts of every lesson, so it comes alone. Read [what the seventh lesson taught](docs/curriculum/lesson-format.md#what-the-seventh-lesson-taught) first.
3. **B-17:** Java, C++, C# and JavaScript, one adapter each, with every example compiled or run in CI.
4. **B-19** with **B-39:** modules and lessons in the left panel, and buttons that stay in place below the caption. Both change the reference pictures of every lesson, so they go together.
5. Lighthouse for the bank, the coffee machines, the vehicles, the checkout and both laboratories, as soon as a version installs without the trust warning. Try again at the start of each milestone.

None of them has to wait for the owner. Each comes on a branch `feature/<name>` or `fix/<name>` and reaches `main` after CI passed. The lessons 8.2 to 8.5 (B-62), 3.2 to 3.4 (B-36), 4.2 to 4.4 (B-37), 5.2 to 5.4 (B-48), 6.2 to 6.4 (B-51) and 7.2 to 7.4 (B-55) follow later in phase 2. The moved sources (B-60) wait for the next check of the sources, and the room on the start page (B-61) has to come before about 30 more lessons. Where lesson 4.3 about abstract classes goes is for the instructor to decide, because it needs the subclasses of module 5.

## Open defects

None is critical or high. The [review of lesson 8.1](docs/reviews/phase-2-names-and-objects-review.md) left its medium risk open, the room on the start page for every planned lesson (B-61), and one low finding, a word and its number on two lines in Arabic (B-59). Its other open low finding, doc comments in TypeScript colored as code, was repaired afterwards as B-58. It also found two faults of lesson 7.1, which B-57 repaired together with storyboard 24 (R20 to R22 of the review of lesson 7.1). While storyboard 24 was described as built, _Start the lesson over_ was found to keep the new example of lessons 5.1 to 8.1 as the learner left it (B-63, low). After the review, arrows to parts that arrive with movement were found to end beside their place (N19), which `fix/arrows-at-rest` repaired. Two low findings of the [review of lesson 7.1](docs/reviews/phase-2-object-relationships-review.md) are open: a long state table on phones (B-53) and the comma before the last item of generated lists (B-54). Its medium risk, the room on the start page, was repaired afterwards with B-52, and eight low findings that it missed were repaired with B-56 and B-57. All findings of the [review of lesson 6.1](docs/reviews/phase-2-polymorphism-review.md) are repaired, the last two with B-50. One medium and one low of the [review of lesson 5.1](docs/reviews/phase-2-inheritance-review.md), three low ones of the [review of lesson 4.1](docs/reviews/phase-2-abstraction-review.md), five of the [review of lesson 3.1](docs/reviews/phase-2-encapsulation-review.md) and one of the [stabilization review](docs/reviews/stabilization-review.md) are marked **Open**, each with its reason.
