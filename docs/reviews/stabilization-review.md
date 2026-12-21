# Review of the stabilization milestone

**This is a self-review by AI.** The same AI made the changes and reviewed them from the points of view that the owner asked for: architecture, security, accessibility, performance and teaching, and in addition the tests. No architect, security engineer, accessibility specialist, professor or other person has reviewed the project. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 20 and 21, 2026. **Object:** Every change since version 0.1.0, before the second lesson was started. The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with S, so that they do not mix with the findings of phase 1.

**Result:** No known critical or high defect is left. Two points stay open: one is the owner's decision, one is written down on purpose.

## Principal software architect

The milestone kept the eight layers and added a place for lessons. A lesson is a folder in `features/lessons` that hands six parts to one shared page ([ADR 0016](../decisions/0016-lesson-architecture.md)). Shared code knows no lesson, and no lesson knows another one or the app frame. A lint rule checks both. Three places still name every lesson: the list of modules, the types of the dictionaries and the reset of the tests. [Adding a lesson](../curriculum/lesson-format.md#adding-a-lesson) lists them. A registry would hide them without saving work.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| S1 | Medium | The lesson page, its texts and the router knew only the car lesson (phase 1 finding 5, backlog B-01). A second lesson would have copied the page | `features/learning`, `stores/createLessonSession.ts`, `app/router.tsx`, `i18n/i18n.ts` | One page for every lesson. The routes come from the lesson folders, and each lesson brings its own dictionary, which is loaded with it | The lesson tests pass against the shared page. `shell.test.tsx` checks the addresses of the lessons |
| S2 | Low | An import of the app frame from a lesson was refused with a message about other lessons. Found with a file that breaks eight rules on purpose | `eslint.config.js` | The message names both | The same file: eight errors, with the new message |

## Senior frontend engineer

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| S3 | High | Motion loaded its animation features as a file of their own. When that file failed, for example on a weak connection or behind a filter, the cars that fade in stayed invisible, and the picture of the lesson was empty. Found by blocking the file in a browser | `features/visualizer/MotionProvider.tsx` | The features come with the lesson, in the same file as Motion ([ADR 0015](../decisions/0015-animation.md)) | No separate file is left that could fail. The journeys pass in three browsers |
| S4 | Medium | When a car leaves the stage, Motion adds an empty style element. The security policy blocked it, and the browser reported a violation. It had been so since version 0.1.0: no test took a car back with full animation, so the fixture that fails on such reports never saw it | `apps/web/responseHeaders.ts` | The policy allows exactly the empty element, by its hash. Every other inline style stays refused | `lesson.spec.ts`, "a car that is taken back fades out", in three browsers |

## Senior backend engineer

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| S5 | Critical (phase 1: low) | Two tabs of one lesson overwrote each other. What the first tab had done was gone as soon as the second one saved (phase 1 finding 14). Phase 1 rated this low, because it needs the same lesson open twice. By our scale it is critical: work is lost without a warning | `domain/lessonProgress.ts`, `stores/createLessonSession.ts`, `services/progressRepository.ts`, `services/storage.ts` | Each part of the progress counts its changes. A tab merges what it finds before each change and whenever another tab saves. Finished steps of both tabs are kept, and of every other part the newer one wins. A tab that was frozen or asleep looks again when it is shown ([ADR 0017](../decisions/0017-merging-progress.md)) | `tabs.test.ts`, `lessonSession.test.ts`, `storage.test.ts`. `tabs.spec.ts` with two real tabs, three times in each browser |
| S6 | Medium | The new format could have cost the progress that version 0.1 had saved, and a tab that still ran 0.1 could have overwritten the new one | `services/progressRepository.ts` | A new key. The old entry is converted when it is read and never written. No tab overwrites the data of a later version | `storage.test.ts` |
| S7 | Low | A lesson that is still open in a tab stores its progress again with its next change, even after the visitor cleared the data of the website. A missing entry looks the same as storage that refuses to work, so a guess would risk real losses | `services/progressRepository.ts` | **Open** on purpose. The [data models](../architecture/data-models.md#saved-on-the-device) say to close the tabs first | – |

## Security engineer

New in this review, because the repository is about to go on GitHub. zizmor 1.33.1 found seven problems in the workflow of version 0.1.0, with its strictest settings. In the workflow of today it finds none.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| S8 | High | The container image of the visual job was named by its tag, which its publisher can move to other content. zizmor rates this high | `.github/workflows/ci.yml` | The image is pinned to the digest of its index, which covers both kinds of processor | zizmor |
| S9 | Low | Two steps wrote a value of the workflow straight into a shell command. The values are fixed today, but a later change could have let text from outside into the command (zizmor: template injection, twice) | `ci.yml` | The values go through the environment | zizmor |
| S10 | Low | The shared setup was taken from the files that the checkout left in the workspace, not from the commit that runs (zizmor: four findings) | `ci.yml` | The `$/` syntax for actions of the same repository | zizmor. GitHub's own parser accepts the file. actionlint 1.7.12 does not know the syntax yet |
| S11 | Low | No license is chosen, so nobody else may reuse the code (B-07) | – | **Open, the owner decides.** The options are in [Publishing on GitHub](../deployment/github.md#license) | – |

Checked without a finding:

| Topic | Result |
| --- | --- |
| Known vulnerabilities | None, `pnpm audit` on December 21, 2026 |
| Deprecated packages | None, `pnpm audit deprecations` |
| Installing | Packages younger than a day, unexpected install scripts and packages that lost their trust level are refused. A frozen install passes these rules |
| What `git add .` takes | 424 files with 14.0 MiB. No secret (gitleaks 8.30.1), no path of this computer, no name and no e-mail address |
| Environment variables | The app reads none, so there is no template to fill. Only the test tools read `CI` |
| Headers | Inline scripts are refused except the theme script, inline styles except one empty element (S4) |
| CI | No secret is used. The token can only read, and the checkout keeps no credentials |

## QA automation engineer

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| S12 | Medium | CI could compare no pictures, because they existed only for macOS (B-06) | `tests/visual`, `scripts/visual-linux.sh`, `ci.yml` | 42 pictures, drawn on Linux for arm64 in the pinned container and looked at one by one. `pnpm test:visual:linux` draws and compares them on any computer with a container runtime ([ADR 0019](../decisions/0019-reference-pictures.md)) | 18 of 18 passed, twice in a row, in the container |
| S13 | Medium | Dependabot would have sent Playwright in one pull request with the other tools. The visual job needs the image of the same version and new pictures, so that pull request would have failed every week. Found by reading the configuration against the workflow | `.github/dependabot.yml` | Playwright comes alone | The file is valid against the published schema. Whether GitHub groups as intended shows only once the repository exists |
| S14 | Low | ESLint 9 is no longer supported by its authors (phase 1 finding 20, B-09) | `package.json`, `eslint.config.js` | ESLint 10, with a maintained fork of the accessibility rules ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)) | `pnpm lint`. The file of S2 shows that the accessibility, hooks, type and layer rules still report |
| S15 | Low | Two documents did not follow the format. Found by the complete run on Linux, then also on the Mac | `docs/architecture/patterns.md`, `docs/decisions/0018-versions-and-supply-chain.md` | Formatted | `pnpm format:check` |

## Accessibility specialist

No new defect was found. Checked:

- The start page moves its cars with a spring of its own now. As before, they move only when movement is "full" and nobody paused them. The tests for the pause button and the three levels of movement pass.
- Another tab never changes the page that a learner reads. The address decides the step. What another tab does changes only where "Continue" leads, and what the simulation shows.
- The Linux pictures include high contrast with system colors and reduced movement. Each one was looked at.
- axe and the keyboard journeys pass, see the [report](stabilization-report.md#results).

No person has used the changes with a screen reader. The [checklists](../accessibility/manual-checklists.md) are still pending.

## Performance engineer

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| S16 | Medium | The scripts of the start page used 98% of their limit (phase 1 finding 35, B-02) | `features/visualizer/spring.ts`, `features/cars/useDrive.ts`, `features/visualizer/MotionProvider.tsx` | A spring and a frame loop of our own on the start page. Motion comes only with a lesson ([ADR 0015](../decisions/0015-animation.md)). A limit of our own, 170 KiB, keeps the room | `pnpm budget`: 158.8 KiB in English, 160.1 in Arabic. Lighthouse gives 100 in all four categories in each of 11 runs, as before |

## Computer science professor

**An AI cannot replace this review.** No text of the lesson changed in this milestone, so its claims were not checked again. Checked were the sources and links of the documents.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| S17 | Medium | The address of a GitHub changelog entry was written from memory and led nowhere (404) | `docs/deployment/github.md` | Replaced by the address of the entry, which was opened and read | All 98 external links of the documents were opened. 83 answered. The 9 DOIs belong to ACM, which refuses automatic visitors, and all 9 exist in the DOI registry. The rest refuse automatic visitors, redirect, or cannot be reached from this network |

## Translation

Nothing was lost. Each of the 504 English and 518 Arabic texts of version 0.1.0 still exists word for word, except two per language. They now speak of "the simulation" instead of "your cars", so that they fit every lesson (`lesson.startOverConfirm`, `lesson.loadExampleHint`). The interface has 235 texts instead of 253, because 24 texts of the car lesson moved into the files of the lesson, 6 of them into a dictionary of its own.

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | Eight layers with a fixed order of imports, and lessons that know no other lesson. Lint checks both |
| Readability | Largest source file 247 lines, 119 source files |
| Type safety | No `any` and no `!` in the source. Nine type assertions, six of them where JSON or the browser hands something over |
| Unnecessary abstraction | None found. The shared page takes six parts, and each part is something that really differs between lessons |
| Duplicate logic | One lesson page instead of one for each lesson |
| Data | Two tabs merge instead of overwriting, and version 0.1 data is converted |
| Security | No known vulnerability. Actions and image pinned, a token that can only read, nothing secret in the files |
| Performance | All budgets met, 41 KiB of room on the start page |
| Accessibility | Behavior unchanged, automatic checks pass |
| Academic accuracy | Lesson unchanged. Links and sources of the documents checked |

## What this review cannot say

Whether GitHub runs the workflow as its documentation says: it has never run there. Whether another developer would cut the lesson format at the same places. Whether the changes work with a screen reader. For that we need the first run on GitHub and other people.
