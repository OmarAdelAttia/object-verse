# Progress

The state at the end of the last session. Whoever continues reads this page first and replaces it at the end. History belongs in the [changelog](CHANGELOG.md).

**Last session:** December 21, 22, 24 and 25, 2026

## Where we are

| Phase | State |
| --- | --- |
| 0 Discovery and architecture | Done |
| 1 First lesson | Built, checked automatically, reviewed by AI. **Reviews by people are pending** |
| Stabilization milestone | Done: one lesson page for all lessons, tabs that merge their progress, ESLint 10, room in the script budget, pictures for Linux ([report](docs/reviews/stabilization-report.md)) |
| 2 Core concepts | **In progress.** Lesson 3.1 _Encapsulation_, lesson 4.1 _Abstraction_, lesson 5.1 _Inheritance_ and lesson 6.1 _Polymorphism_ are built, checked automatically and reviewed by AI ([report of 3.1](docs/reviews/phase-2-encapsulation-report.md), [report of 4.1](docs/reviews/phase-2-abstraction-report.md), [report of 5.1](docs/reviews/phase-2-inheritance-report.md), [report of 6.1](docs/reviews/phase-2-polymorphism-report.md)). **Reviews by people are pending.** Object relationships, memory and the other lessons of modules 3 to 6 have not started |

The app runs, and the lessons _Classes and objects_, _Encapsulation_, _Abstraction_, _Inheritance_ and _Polymorphism_ can be completed in English and Arabic. Nothing in them is a placeholder. Since December 25, 2026 the state table gives each object a table of its own when the columns do not fit, as with three vehicles on a phone (B-49, [ADR 0020](docs/decisions/0020-state-table-layout.md)), and code on buttons stays inside the button with large text in _Developer_ mode (B-50). The app is not hosted anywhere.

**Git:** The repository is on GitHub and public. `main` holds what is finished, `develop` collects work, and each feature or fix gets a branch of its own ([how](CONTRIBUTING.md#a-change-from-start-to-end)). Since December 22, 2026 the owner allows pushes of finished milestones. On that day the two commits of the first push were replaced, with the owner's permission, by one that follows Conventional Commits, and they are kept as the tag `backup/first-push-2026-12-21` ([guide](docs/deployment/github.md#creating-the-repository)). Lesson 5.1 was built on `feature/inheritance-lesson` and reached `develop` and `main` on December 24, 2026, each time after CI passed all six jobs. B-49 followed on December 25 in the same way. Lesson 6.1 was built on `feature/polymorphism-lesson` on December 24 and 25 and reached `develop` and `main` on December 25 in the same way. B-50 was made on `fix/code-in-buttons` the same day and goes to `develop` and `main` in the same way.

## Last complete check

December 25, 2026, with B-50, all green on one Mac, with the pictures also in the Linux container of CI. Lesson 6.1 before it passed CI with all six jobs on `main`, and a fresh clone of `main` from GitHub passed every local check with the numbers of [its report](docs/reviews/phase-2-polymorphism-report.md#results):

| Check | Result |
| --- | --- |
| Formatting, documents, code rules, types | Passed. 72 documents, no lint error or warning, five projects |
| Unit and component tests | 879 passed, 99.6% of all lines, 97.4% of all branches |
| Journeys in three browsers | 395 passed, 76 skipped on purpose. The tests with large text run in both modes since B-50 |
| Budgets | 11 passed. The checkout adds 34.5 KiB of script, and the start page has 163.1 KiB ([sizes](docs/performance/budgets-and-results.md#downloads)) |
| Pictures | 59 tests passed on macOS and 59 in the Linux container, 107 pictures each |
| `pnpm audit` | No known vulnerability, no deprecated package |

Details: [report of the lesson _Polymorphism_](docs/reviews/phase-2-polymorphism-report.md#results). Lighthouse was not run for the bank, the coffee machines, the vehicles and the checkout, because pnpm refused to install versions 13.9.0 and 13.9.1, also when checked again on December 25, and the rule that refused them stays ([why](docs/performance/budgets-and-results.md#lighthouse)).

## Waiting for the owner

| # | What | Why it matters |
| --- | --- | --- |
| 1 | Make the settings on GitHub | No rule protects `main` yet, and private vulnerability reporting and the dependency graph are off. The [list](docs/deployment/github.md#settings-after-the-first-push) has nine settings. The manual run of CI is also left ([first run](docs/deployment/github.md#the-first-run)) |
| 2 | Choose a license | Without it nobody else may use or improve the project (B-07) |
| 3 | Find an instructor and a bilingual reader | The texts of the five lessons are drafts until then. The packages cover lessons 2.1, 3.1, 4.1, 5.1 and 6.1 (B-03) |
| 4 | Try a screen reader and a real phone | Automatic checks cannot do that. The [checklists](docs/accessibility/manual-checklists.md) now include the bank, the coffee machines, the vehicles and the checkout (B-04) |
| 5 | Decide about the test with students | It needs permission first (B-05) |
| 6 | Tidy the Figma file | Five old frames to delete, ten frames to rename, two texts to correct. The bank, the coffee machines, the vehicles and the checkout are not in the file. [List](docs/design/figma-handoff.md#still-to-do-by-hand) |

## Next step

The owner set the order on December 22, 2026: inheritance, polymorphism, object relationships and memory, then the rest of phase 2. Inheritance and polymorphism are done.

1. **B-35:** Highlighted statements, such as the code line of a caption or `return payment.pay(bill)` in the checkout, break at a dot or after an opening parenthesis, and never inside a number or a name, such as `withdraw(6` above `00)`, on a branch `fix/*`. `Statement` needs the breaks of `BreakableCode` across its colored tokens. It repairs E6 of the [review of lesson 3.1](docs/reviews/phase-2-encapsulation-review.md).
2. **B-15:** Object relationships in the assembly laboratory, lesson 7.1. Turn the [outline](docs/animations/storyboards.md#outlines-of-the-planned-experiences) into a storyboard, and read [what the fifth lesson taught](docs/curriculum/lesson-format.md#what-the-fifth-lesson-taught).
3. **B-16:** The memory visualizer, for module 8.
4. **B-19** with **B-39:** modules and lessons in the left panel, and buttons that stay in place below the caption. Both change the reference pictures of every lesson, so they go together.
5. Lighthouse for the bank, the coffee machines, the vehicles and the checkout, as soon as a version installs without the trust warning. Try again at the start of each milestone.

None of them has to wait for the owner. Each comes on a branch `feature/<name>` or `fix/<name>` and reaches `main` after CI passed. The lessons 3.2 to 3.4 (B-36), 4.2 to 4.4 (B-37), 5.2 to 5.4 (B-48) and 6.2 to 6.4 (B-51) follow later in phase 2. Where lesson 4.3 about abstract classes goes is for the instructor to decide, because it needs the subclasses of module 5.

## Open defects

None is critical or high. All findings of the [review of lesson 6.1](docs/reviews/phase-2-polymorphism-review.md) are repaired, the last two with B-50. One medium and one low of the [review of lesson 5.1](docs/reviews/phase-2-inheritance-review.md), three low ones of the [review of lesson 4.1](docs/reviews/phase-2-abstraction-review.md), six of the [review of lesson 3.1](docs/reviews/phase-2-encapsulation-review.md) and one of the [stabilization review](docs/reviews/stabilization-review.md) are marked **Open**, each with its reason.
