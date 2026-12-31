# Architecture Decision Records

Each record explains one decision that would be expensive to reverse, or that looks strange without its reason. Format: context, decision, alternatives, consequences.

| # | Decision | Status |
| --- | --- | --- |
| [0001](0001-monorepo.md) | One repository with packages that are used as source code | Accepted |
| [0002](0002-versions.md) | Newest version of each tool that fits all others | Replaced by 0018 |
| [0003](0003-simulation-engine.md) | A simulation without React that every view reads | Accepted |
| [0004](0004-timeline.md) | Complete snapshots for time travel, commands for saving | Accepted |
| [0005](0005-layers.md) | Layers in the web app, checked by the linter | Accepted |
| [0006](0006-animation.md) | SVG and CSS first, Motion for springs, no 3D yet | Replaced by 0015 |
| [0007](0007-content.md) | Lessons as JSON, validated in the tests | Accepted |
| [0008](0008-languages.md) | Language in the address, fallback for whole pages | Accepted |
| [0009](0009-design-tokens.md) | Design tokens in TypeScript, rendered to CSS | Accepted |
| [0010](0010-local-progress.md) | Progress stays on the device until there is an account | Accepted, partly replaced by 0017 |
| [0011](0011-no-code-execution.md) | Simulated code, proven against real programs | Accepted |
| [0012](0012-testing.md) | Real browsers for journeys, budgets and pictures | Accepted, partly replaced by 0019 |
| [0013](0013-continue-at.md) | Focus and view continue where the learner's action had its effect | Accepted |
| [0014](0014-static-hosting.md) | Static files with a strict security policy | Accepted |
| [0015](0015-animation.md) | SVG and CSS first, a spring of our own on the start page, Motion only in lessons | Accepted |
| [0016](0016-lesson-architecture.md) | One lesson page for every lesson, and a folder for each lesson | Accepted |
| [0017](0017-merging-progress.md) | Tabs merge their progress instead of overwriting it | Accepted |
| [0018](0018-versions-and-supply-chain.md) | Newest compatible versions, ESLint 10, and a waiting time before installing | Accepted |
| [0019](0019-reference-pictures.md) | Reference pictures from Linux on arm64, in a pinned container | Accepted |
| [0020](0020-state-table-layout.md) | The state table measures whether its columns fit, and otherwise gives each object a table | Accepted |
| [0021](0021-arrows-measured-from-the-page.md) | Arrows between the parts of a picture are measured from the page | Accepted |
| [0022](0022-programming-languages.md) | Texts for the chosen programming language, and every language checked by its own tools | Accepted |
| [0023](0023-javascript-stand-ins.md) | JavaScript writes what it lacks as comments and conventions, and the tests compare them with the code | Accepted |
| [0024](0024-code-of-the-chosen-language.md) | A lesson fetches the code of the chosen language as one file, and shows it when it has arrived | Accepted |
| [0025](0025-sources-of-the-chosen-language.md) | A learner finds the sources of the texts that they read | Accepted |
| [0026](0026-java-compact-files-and-watched-classes.md) | Java programs are compact source files, and the parity tests watch the classes with the class-file API | Accepted |
| [0027](0027-names-spelled-for-the-language.md) | The page spells the names in shared code for the chosen language | Accepted |
| [0028](0028-csharp-top-level-programs-and-roslyn-watch.md) | C# programs use top-level statements, the compiler of the SDK checks them without a project, and Roslyn watches the classes | Accepted |

**Adding one:** Copy the newest record, take the next number and keep it under one page. A decision is never rewritten. If it changes, a new record replaces it and the old one gets the status "Replaced by …".
