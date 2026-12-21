# Report of phases 0 and 1

Version 0.1.0, finished on December 20, 2026.

**In short:** The first lesson works from start to end, in English and Arabic, with the mouse, with the keyboard alone, at the size of a phone, and with or without movement. All automatic checks pass. No person has reviewed the content, the translation, the accessibility or the code yet.

## What was built

The brief asks for 19 results in phase 0. All of them exist, and the [index](../README.md#phase-0-chapter-37) says where.

Phase 1, in the order of the brief:

| Asked for | Built | Where |
| --- | --- | --- |
| React and TypeScript | Monorepo with the web app and four packages, strict types | [`apps/web`](../../apps/web), [`packages`](../../packages) |
| SCSS design system | Tokens in TypeScript that become CSS variables, style modules | [`design-tokens`](../../packages/design-tokens/src), [Design system](../design/design-system.md) |
| Responsive navigation | Header, skip link, steps of the lesson, from 320 pixels upwards | [`AppShell.tsx`](../../apps/web/src/app/AppShell.tsx) |
| Landing page | A question that can be answered and tried on the first screen | [`features/landing`](../../apps/web/src/features/landing) |
| Light, dark and system theme, more themes possible | Two themes with 36 values each. A third one needs one file and a name | [`themes`](../../packages/design-tokens/src/themes) |
| Internationalization for eight locales | All eight are known. English and Arabic are open, the other six lead to English and say so | [`i18n`](../../apps/web/src/i18n) |
| Complete first lesson in English and Arabic | 253 texts of the interface, the curriculum and the lesson in both languages | [`locales`](../../apps/web/src/locales), [`content`](../../content) |
| Right to left | Layout, focus and arrow keys. Code and timeline keep their direction | [Internationalization](../architecture/internationalization.md#right-to-left) |
| Learning roadmap | 19 modules with prerequisites. 18 are marked as planned | [`features/roadmap`](../../apps/web/src/features/roadmap) |
| Interactive lesson layout | Steps, text and workshop side by side, stacked on phones | [`features/learning`](../../apps/web/src/features/learning) |
| Lesson _Classes and objects_ | Nine steps as chapter 40 describes them | [`content/lessons`](../../content/lessons) |
| Real-Life Mode, Developer Mode | Two explanations, one progress | Same |
| Car blueprint animation | Body, wheels and engine draw themselves, the labels follow | [Storyboard 1](../animations/storyboards.md#1-the-blueprint-draws-itself) |
| TypeScript and Python examples | Two classes and all programs of the lesson, each one executed by a test | [`content/code-examples`](../../content/code-examples) |
| Object inspector | Table with every attribute of every car, changes are marked | [`StateTable.tsx`](../../apps/web/src/features/visualizer/StateTable.tsx) |
| Animation controls | Play, pause, restart, single steps, timeline, speed, full screen, transcript | [`workbench`](../../apps/web/src/features/learning/workbench) |
| Reduced-motion alternative | Reduced and none, from the device or chosen | [Storyboards](../animations/storyboards.md#three-levels) |
| Progress on the device | Cars, position, tasks and answers survive a reload | [`progressRepository.ts`](../../apps/web/src/services/progressRepository.ts) |
| Interactive quiz | Six questions, feedback for every option | [`QuizStep.tsx`](../../apps/web/src/features/learning/steps/QuizStep.tsx) |
| Five kinds of tests | Unit, component, accessibility, pictures, journeys | [Testing](../testing/strategy.md#levels) |
| CI pipeline | Four jobs. Prepared, not yet run on GitHub | [`ci.yml`](../../.github/workflows/ci.yml) |
| README, demonstration in three minutes | Both. The steps of the demonstration were tried in a browser | [README](../../README.md), [Demonstration](../demo-script.md) |

All 25 abilities that chapter 42 asks for are in the [requirements](../product/requirements.md#functional-requirements), each with its test.

## Decisions

All 14 are [recorded](../decisions/README.md). These three shape everything else:

1. **One simulation, many views** ([0003](../decisions/0003-simulation-engine.md)). The rules know nothing about the screen, so picture, text, table and code cannot disagree.
2. **Whole states for time travel, commands for saving** ([0004](../decisions/0004-timeline.md)). Nothing is calculated backwards.
3. **No execution of code in the browser** ([0011](../decisions/0011-no-code-execution.md)). What the page shows is called a simulation. The tests prove it against real Python and TypeScript.

## Files

The project started from an empty folder, so every file is new.

| Folder | Files | Lines | Content |
| --- | --- | --- | --- |
| `apps/web/src` | 122 | 8,600 | Pages, components, styles and texts of the interface |
| `packages/*/src` | 28 | 1,500 | Simulation, language adapters, lesson schema, design tokens |
| `apps/web/test`, `packages/*/test`, `tests` | 73 | 3,600 | Tests, and 42 reference pictures |
| `content` | 21 | 1,800 | Lesson, curriculum, example programs, sources |
| `docs` and the documents beside the README | 60 | 7,300 | Documents, without the brief |
| Everything else | 41 | – | Configuration, build helpers, CI, scripts |

## Run it

```sh
pnpm install
pnpm dev                    # http://localhost:5173
pnpm build && pnpm preview  # http://localhost:4173, the version for visitors
```

The [README](../../README.md#run-it) also says what to do if pnpm cannot be installed.

## Results

Complete run on December 20, 2026, on one Mac with an Apple processor, macOS, Node 24.18.

### Tests

| Check | Command | Result |
| --- | --- | --- |
| Formatting | `pnpm format:check` | Passed |
| Links, anchors and code quotations in documents | `pnpm docs:check` | Passed |
| Code rules, style rules | `pnpm lint`, `pnpm lint:styles` | No error, no warning |
| Types | `pnpm typecheck` | No error in five projects |
| Unit and component tests | `pnpm test:coverage` | 276 of 276 passed, 18 files |
| Translations | `pnpm i18n:report` | English and Arabic 253 of 253 |
| Journeys in Chromium, Firefox, WebKit | `pnpm test:e2e` | 107 passed, 16 skipped on purpose |
| Budgets | `pnpm budget` | 3 of 3 passed |
| Pictures | `pnpm test:visual` | 18 of 18 passed, 42 pictures |
| Known vulnerabilities | `pnpm audit` | None found |

The 16 skipped tests are the automatic accessibility rules in Firefox and WebKit. They give the same answer in every browser, so they only run in Chromium.

**Are the tests reliable?** We repeated all unit and component tests 70 times with five runs at once, every browser test four times, and the pictures and budgets three times. Nothing failed. Before that, repeating had exposed tests that failed now and then (finding 21).

### Coverage

| Measure    | Result                 | Required                                                 |
| ---------- | ---------------------- | -------------------------------------------------------- |
| Statements | 98.9% (1,408 of 1,423) | 90% in packages, 85% in shared components, 80% elsewhere |
| Branches   | 96.2% (751 of 781)     | Same                                                     |
| Functions  | 98.9% (529 of 535)     | Same                                                     |
| Lines      | 99.7% (1,197 of 1,201) | Same                                                     |

One branch depends on the moment of an animation frame, so that number can differ by one between two runs.

### Accessibility

- **Automatic:** axe finds no violation on 12 pages, in both languages and themes, nor after the actions that reveal something new.
- **Keyboard:** The whole lesson can be finished without a pointer in three browsers, with a visible focus at every stop.
- **Adapting:** Nothing is cut off at 320 pixels, with text twice as large on a phone, and with wider spacing.
- **By people:** Not tested. The ten [checklists](../accessibility/manual-checklists.md) are ready.

WCAG 2.2 AA is the target. We do not claim to conform to it. The evidence for each criterion is in the [strategy](../accessibility/strategy.md#criteria-and-evidence).

### Speed

| Measure | Result | Limit |
| --- | --- | --- |
| Scripts of the start page | 194.1 KiB in English, 195.5 in Arabic | 200 KiB |
| Everything on the start page | 288.8 KiB in English, 376.7 in Arabic | 1,024 KiB |
| Scripts that the lesson adds | 22.5 KiB in English, 23.7 in Arabic | 150 KiB |
| Lighthouse: performance, accessibility, best practices, SEO | 100 in each of 11 runs | 95, 100, 95, 95 |
| Largest element visible (LCP), slowed phone | 0.9 s | 2.5 s |
| Jumping layout (CLS) | 0, and 0.024 on the Arabic start page | 0.1 |
| Movement | 60 frames per second, also with a processor slowed six times | 60 |
| Reaction to input (INP) | **Not measured.** It needs real visitors | 200 ms |

These are laboratory values. [All measurements and their limits](../performance/budgets-and-results.md).

### Pictures

The app is compared with 42 pictures at 390, 768 and 1440 pixels: light and dark, English and Arabic, focus, refusal, failure, loading, reduced movement, system colors and ten frames of the animations. All are unchanged since the last time somebody looked at them. That somebody was the AI that wrote the code.

Compared with the screens in Figma, 1.3 to 3.7 percent of the pixels differ clearly, almost only because text is drawn differently ([details](../design/figma-handoff.md#the-figma-file)).

## Review of the code

The same AI reviewed its work from eight points of view and recorded [44 findings](phase-1-review.md).

| Severity | Found | Repaired | Open |
| -------- | ----- | -------- | ---- |
| Critical | 0     | –        | –    |
| High     | 6     | 6        | 0    |
| Medium   | 23    | 21       | 2    |
| Low      | 15    | 13       | 2    |

The open ones are listed under _Known limits_. This was a **self-review**. A review by another developer is pending.

## Reviews by people

| Review | State | Material |
| --- | --- | --- |
| Academic | **Pending** | [Package for an instructor](../curriculum/review-academic.md), about 60 minutes |
| Arabic translation | **Pending** | [Package for a bilingual reader](../curriculum/review-translation-ar.md) |
| Accessibility | **Pending** | [Ten checklists](../accessibility/manual-checklists.md) |
| Code | **Pending** | [Findings of the self-review](phase-1-review.md) |
| Students | **Pending,** needs permission | [Plan and sheets](../research/plan.md) |

The lesson has 26 factual claims. For 24 of them, the AI opened and read a source or ran a program. Two are open: the advice on when a class is worth writing, and a statement about UML that the lesson does not use. The app shows the status "draft" in the footer of every page and in the lesson.

## Known limits

**What learners notice**

- One lesson. The other 18 modules are planned and cannot be opened.
- Progress stays in one browser. Two open tabs overwrite each other.
- The car is shown from the side only.
- The app needs JavaScript. Without it there is a note in both languages.

**What we do not know yet**

- Whether people understand objects better afterwards.
- Whether it works well with a screen reader, on a real phone and in high contrast on Windows.
- Whether the Arabic sounds natural.

**What developers should know**

- The scripts of the start page use 98% of their limit (backlog B-02).
- The lesson format fits exactly one lesson (B-01).
- ESLint 9 is no longer supported by its authors, but a plugin we need accepts nothing newer (B-09).
- CI has never run on GitHub, and there are no reference pictures for Linux (B-06).
- No license has been chosen (B-07).
- The Figma file has some leftovers to [tidy by hand](../design/figma-handoff.md#still-to-do-by-hand).

## What remains

Before phase 2, in this order:

1. **Owner:** Create the repository and start CI (B-06). Choose a license (B-07).
2. **Owner:** Find an instructor and a bilingual reader (B-03), and go through the checklists with a screen reader and a real phone (B-04).
3. **Development:** Make room in the script budget (B-02).
4. **Owner, then everybody:** Ask for permission and test with five students (B-05).

## Recommended next phase

**Phase 2, beginning with encapsulation and the bank machine.** It is the next idea after "each object has its own state", and this lesson already prepares it: a moving car refuses to be refueled. As the second lesson it also shows which parts of the lesson format are general (B-01).

Finish this one lesson completely before the others start. The [roadmap](../../ROADMAP.md#phase-2-core-concepts--in-progress) explains the order.
