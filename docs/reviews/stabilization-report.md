# Report of the stabilization milestone

Between version 0.1.0 and the second lesson, finished on December 21, 2026.

**In short:** The start page downloads 18% less script, the lesson page fits any number of lessons, two open tabs no longer lose each other's work, and every tool is on a supported version. The project is ready for a first push to GitHub, and the reference pictures exist for Linux as well. All automatic checks pass on macOS and on Linux. Nothing was published or pushed, and no person has reviewed the changes.

## What was asked, and what was done

| # | Asked for | State | Where |
| --- | --- | --- | --- |
| 1 | A smaller start page with room in the budget | Done. Scripts went from 194.1 to 158.8 KiB. 41 KiB are left to the limit of the brief, 11 KiB to a limit of our own | [Budgets](../performance/budgets-and-results.md), [ADR 0015](../decisions/0015-animation.md) |
| 2 | A lesson architecture for several lessons | Done. One page, a folder for each lesson, six parts that differ | [ADR 0016](../decisions/0016-lesson-architecture.md), [Adding a lesson](../curriculum/lesson-format.md#adding-a-lesson) |
| 3 | Progress in several tabs without losses | Done. Tabs merge instead of overwriting | [ADR 0017](../decisions/0017-merging-progress.md), [data models](../architecture/data-models.md#saved-on-the-device) |
| 4 | A supported ESLint | Done. ESLint 10.17.0 | [ADR 0018](../decisions/0018-versions-and-supply-chain.md) |
| 5 | Compatible and safe dependencies | Done. Newest compatible versions, no known vulnerability, 407 package versions instead of 514, a day of waiting before a new version is installed | [ADR 0018](../decisions/0018-versions-and-supply-chain.md), [attribution](../../ATTRIBUTION.md) |
| 6 | The monorepo ready for GitHub | Done, up to the owner's steps. Ignore rules, line ends, templates for issues and pull requests, Dependabot, a guide for the first push | [Publishing on GitHub](../deployment/github.md) |
| 7 | GitHub Actions and Linux checked | Done as far as possible without GitHub. The workflow passes GitHub's parser, actionlint and zizmor, and every check ran on Linux in the image of CI | [Testing in CI](../testing/strategy.md#in-ci) |
| 8 | Reliable pictures on several platforms | Done. Pictures for each platform and processor, drawn for Linux in a pinned container | [ADR 0019](../decisions/0019-reference-pictures.md), [Reference pictures](../testing/strategy.md#reference-pictures) |
| 9 | Security, ignore rules, environment, license | Done, except the license, which the owner chooses | [SECURITY.md](../../SECURITY.md), [License](../deployment/github.md#license) |
| 10 | Design system and Figma documents | Documents done. The Figma file could not be changed: the account's plan allows 20 calls a month, and they were used up | [Design system](../design/design-system.md), [Figma](../design/figma-handoff.md#still-to-do-by-hand) |
| 11 | Another review | Done, 17 findings | [Review](stabilization-review.md) |
| 12 | All tests, with real results | Done, see below | [Results](#results) |

## Decisions

Five new ones, 19 in all ([list](../decisions/README.md)). Two of them shape the next lessons:

1. **One lesson page for all lessons** ([0016](../decisions/0016-lesson-architecture.md)). A lesson hands over its simulation, its code, its narration and four pictures. Steps, timeline, transcript, questions and progress are written once.
2. **Tabs merge** ([0017](../decisions/0017-merging-progress.md)). Each part of the progress counts its changes, and the newer part wins in every tab. No tab has to lead.

## Files

Compared with version 0.1.0, without installed packages and generated files:

| Kind | Files |
| --- | --- |
| Created | 69. Most of them are parts that moved out of the car-only page, into `features/cars`, `features/learning` and the folder of the lesson |
| Reference pictures | 42 new ones for Linux. The 42 of macOS moved to `darwin-arm64`, byte for byte unchanged |
| Changed | 101 |
| Deleted | 30, after their content had moved |

Git would take 424 files with 14.0 MiB ([details](../deployment/github.md#what-goes-into-the-repository)).

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173
pnpm verify                 # every check of CI except the pictures
pnpm test:visual            # pictures, on a Mac with Apple silicon
pnpm test:visual:linux      # pictures for Linux, in the container of CI
```

Without a global pnpm, write `npx pnpm` instead of `pnpm` ([README](../../README.md#run-it)).

## Results

Complete run on December 21, 2026, on one Mac with an Apple processor, macOS, Node 24.18. The pictures for Linux were compared in the pinned container of CI, in a Linux machine on the same Mac.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Links, anchors and code quotations in documents | `pnpm docs:check` | Passed, 63 documents |
| Code rules, style rules | `pnpm lint`, `pnpm lint:styles` | No error, no warning |
| Types | `pnpm typecheck` | No error in five projects |
| Unit and component tests | `pnpm test:coverage` | 321 of 321 passed, 22 files |
| Translations | `pnpm i18n:report` | English and Arabic 235 of 235 |
| Journeys in Chromium, Firefox, WebKit | `pnpm test:e2e` | 113 passed, 16 skipped on purpose |
| Budgets | `pnpm budget` | 3 of 3 passed |
| Pictures on macOS | `pnpm test:visual` | 18 of 18 passed, 42 pictures |
| Pictures on Linux for arm64 | `pnpm test:visual:linux` | 18 of 18 passed, 42 pictures |
| Known vulnerabilities | `pnpm audit` | None found |
| Deprecated packages | `pnpm audit deprecations` | None found |

The 16 skipped tests are the automatic accessibility rules in Firefox and WebKit. They give the same answer in every browser, so they run only in Chromium.

Earlier on the same day, every check of CI also ran on Linux in the image of CI. All passed except the format check, which found two documents (finding S15). After the repair the format check passes on the Mac; it has not run on Linux again.

### Coverage

| Measure    | Result                 | Required                                                 |
| ---------- | ---------------------- | -------------------------------------------------------- |
| Statements | 98.8% (1,627 of 1,647) | 90% in packages, 85% in shared components, 80% elsewhere |
| Branches   | 95.1% (838 of 881)     | Same                                                     |
| Functions  | 99.2% (598 of 603)     | Same                                                     |
| Lines      | 99.6% (1,404 of 1,409) | Same                                                     |

### Accessibility

- **Automatic:** axe finds no violation on any page, in both languages and themes, nor after the actions that reveal something new or when something fails.
- **Keyboard:** The whole lesson can be finished without a pointer in three browsers.
- **What changed:** Nothing that a learner sees. The macOS pictures are the same as in version 0.1.0.
- **By people:** Not tested. The [checklists](../accessibility/manual-checklists.md) are ready.

WCAG 2.2 AA is the target. We do not claim to conform to it.

### Speed

| Measure | 0.1.0 | Now | Limit |
| --- | --- | --- | --- |
| Scripts of the start page, English | 194.1 KiB | 158.8 KiB | 200 KiB (ours: 170) |
| Scripts of the start page, Arabic | 195.5 KiB | 160.1 KiB | Same |
| Everything on the start page, English | 288.8 KiB | 253.5 KiB | 1,024 KiB |
| Scripts that the lesson adds, English | 22.5 KiB | 56.9 KiB | 150 KiB |
| Lighthouse, four categories | 100 in each of 11 runs | 100 in each of 11 runs | 95, 100, 95, 95 |

The lesson adds more now, because the animation library moved from the start page into the lesson. Opened directly by a link, the lesson needs 270.1 KiB, about as much as before (271.0). These are laboratory values ([all measurements](../performance/budgets-and-results.md)).

### Pictures

42 pictures for each platform, at 390, 768 and 1440 pixels. The Linux pictures were drawn in the pinned container and looked at one by one, on contact sheets, before they were kept. They differ from the macOS pictures mainly in how text is drawn, and some pages are a few pixels taller or shorter. The five frames of the assembly are identical on both platforms.

## Review of the code

The same AI reviewed its changes and recorded [17 findings](stabilization-review.md).

| Severity | Found | Repaired | Open |
| -------- | ----- | -------- | ---- |
| Critical | 1     | 1        | 0    |
| High     | 2     | 2        | 0    |
| Medium   | 7     | 7        | 0    |
| Low      | 7     | 5        | 2    |

The critical one is the loss of work between two tabs. Phase 1 had rated it low. This was a **self-review**. A review by another developer is pending.

## Reviews by people

Unchanged since [phase 1](phase-1-report.md#reviews-by-people): all are pending. No text of the lesson changed in this milestone.

## Known limits

- Still one lesson, until the second one is finished.
- CI has never run on GitHub, because there is no repository yet. Its first run may find what no tool here can see ([checklist](../deployment/github.md#the-first-run)).
- No license.
- The pictures for Linux exist for arm64 only. CI uses an arm64 runner for them.
- A lesson that is still open in a tab stores its progress again after the visitor cleared the data of the website (finding S7).
- The Figma file still shows the state of phase 1.
- Reaction to input (INP) needs real visitors and was not measured.

## What remains

1. **Owner:** Choose a license, create the repository and push for the first time ([guide](../deployment/github.md)).
2. **Owner:** A Figma seat that allows more calls, or the [steps by hand](../design/figma-handoff.md#still-to-do-by-hand).
3. **Owner:** Reviewers and the test with students, as after phase 1.

## Recommended next phase

**Phase 2, beginning with encapsulation and the bank machine,** as the brief and the [roadmap](../../ROADMAP.md#phase-2-core-concepts--in-progress) say. It is the first lesson that uses the shared page without being the one it was cut from, so it shows whether the cuts are in the right places.
