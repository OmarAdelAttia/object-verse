# Progress

The state at the end of the last session. Whoever continues reads this page first and replaces it at the end. History belongs into the [changelog](CHANGELOG.md).

**Last session:** December 20 and 21, 2026

## Where we are

| Phase | State |
| --- | --- |
| 0 Discovery and architecture | Done |
| 1 First lesson | Built, checked automatically, reviewed by AI. **Reviews by people are pending** |
| Stabilization milestone | Done: one lesson page for all lessons, tabs that merge their progress, ESLint 10, room in the script budget, pictures for Linux ([report](docs/reviews/stabilization-report.md)) |
| 2 Core concepts | **In progress.** Lesson 3.1 _Encapsulation_ is built, checked automatically and reviewed by AI ([report](docs/reviews/phase-2-encapsulation-report.md)). **Reviews by people are pending.** The other lessons and modules of the phase have not started |

The app runs, and the lessons _Classes and objects_ and _Encapsulation_ can be completed in English and Arabic. Nothing in them is a placeholder. The app is not hosted anywhere.

**Git:** The repository is on GitHub and public. `main` holds what is finished, `develop` collects work, and each feature or fix gets a branch of its own ([how](CONTRIBUTING.md#a-change-from-start-to-end)). Since December 22, 2026 the owner allows pushes of finished milestones. On that day the two commits of the first push were replaced, with the owner's permission, by one that follows Conventional Commits, and they are kept as the tag `backup/first-push-2026-12-21` ([guide](docs/deployment/github.md#creating-the-repository)).

## Last complete check

December 21, 2026, all green:

| Check | Result |
| --- | --- |
| Formatting, documents, code rules, types | Passed. 65 documents, no lint error or warning, five projects |
| Unit and component tests | 469 passed, 99.6% of all lines, 96.1% of all branches |
| Journeys in three browsers | 127 passed, 20 skipped on purpose |
| Budgets | 5 passed |
| Pictures | 26 tests passed on macOS and 26 in the Linux container, 54 pictures each |
| `pnpm audit` | No known vulnerability, no deprecated package |

Details: [report of the lesson _Encapsulation_](docs/reviews/phase-2-encapsulation-report.md#results). Lighthouse was not run for the bank, because pnpm refused to install it ([why](docs/performance/budgets-and-results.md#lighthouse)).

## Waiting for the owner

| # | What | Why it matters |
| --- | --- | --- |
| 1 | Make the settings on GitHub | No rule protects `main` yet, and private vulnerability reporting and the dependency graph are off. The [list](docs/deployment/github.md#settings-after-the-first-push) has nine settings. Close pull request #1 of Dependabot unless it closes itself once the rule against TypeScript 7 reaches `main` ([ADR 0018](docs/decisions/0018-versions-and-supply-chain.md)). The manual run of CI is also left ([first run](docs/deployment/github.md#the-first-run)) |
| 2 | Choose a license | Without it nobody else may use or improve the project (B-07) |
| 3 | Find an instructor and a bilingual reader | The texts of both lessons are drafts until then. The packages cover lessons 2.1 and 3.1 (B-03) |
| 4 | Try a screen reader and a real phone | Automatic checks cannot do that. The [checklists](docs/accessibility/manual-checklists.md) now include the bank (B-04) |
| 5 | Decide about the test with students | It needs permission first (B-05) |
| 6 | Tidy the Figma file | Five old frames to delete, ten frames to rename, two texts to correct. The bank is not in the file. [List](docs/design/figma-handoff.md#still-to-do-by-hand) |

## Next step

1. **B-12:** Abstraction with the coffee machine, which the owner chose to come next on December 21, 2026. Turn its [outline](docs/animations/storyboards.md#outlines-of-the-planned-experiences) into a storyboard first, as for the bank, and read [what the second lesson taught](docs/curriculum/lesson-format.md#what-the-second-lesson-taught).
2. **B-19:** Show modules and lessons in the left panel. With two lessons, the links from one lesson to the next are done, the panel is not.
3. Measure the bank with Lighthouse as soon as a version installs without the trust warning.

None of them has to wait for the owner. The lessons 3.2 to 3.4 can follow at any time (B-36).

## Open defects

None is critical or high. Six low findings of the [phase 2 review](docs/reviews/phase-2-encapsulation-review.md) and one of the [stabilization review](docs/reviews/stabilization-review.md) are marked **Open**, each with its reason.
