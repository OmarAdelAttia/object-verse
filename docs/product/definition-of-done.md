# Definition of Done

A feature is finished when all 20 points are fulfilled. "Almost" counts as open. Human reviews are tracked separately, because they can take weeks and must never be replaced by a guess.

## The points, and where phase 1 stands

| # | Point | How to check | Phase 1 |
| --- | --- | --- | --- |
| 1 | The required functions exist | [Requirements](requirements.md) | Yes |
| 2 | The acceptance criteria are met | Each criterion has a test or a named manual check | Yes, except for the manual checks below |
| 3 | Unit tests pass | `pnpm test` | Yes |
| 4 | Integration tests pass | `pnpm test` (project _web_) | Yes |
| 5 | End-to-end tests pass in three browsers | `pnpm test:e2e` | Yes |
| 6 | Types are correct | `pnpm typecheck` | Yes |
| 7 | Code and styles follow the rules | `pnpm lint`, `pnpm lint:styles`, `pnpm format:check` | Yes |
| 8 | The production build works | `pnpm build` | Yes |
| 9 | Accessibility is taken care of | [Strategy](../accessibility/strategy.md), automated checks | Automated part yes, manual part open |
| 10 | Everything works with the keyboard | `keyboard.spec.ts` | Yes |
| 11 | It works with reduced movement and with none | `preferences.spec.ts`, `lesson.spec.ts` | Yes |
| 12 | The layout fits phone, tablet and desktop | Pictures at 390, 768 and 1440 pixels, reflow at 320 | Yes |
| 13 | All available themes work | Contrast tests, pictures in light and dark | Yes |
| 14 | Every text exists in every available language | `pnpm i18n:report` | Yes |
| 15 | Failures are handled and explained | Tests for failed downloads, blocked storage, wrong addresses, damaged data | Yes |
| 16 | Somebody looked at visual changes | `pnpm test:visual`, report | Yes, by the AI that wrote the code |
| 17 | Speed was measured | `pnpm budget`, Lighthouse, [results](../performance/budgets-and-results.md) | Yes, in the laboratory |
| 18 | The documentation is up to date | `pnpm docs:check`, reading | Yes |
| 19 | The code was reviewed | [Review report](../reviews/phase-1-review.md) | By AI. A human review is open |
| 20 | No critical defect is known | [Review report](../reviews/phase-1-review.md), issues | Yes |

The numbers behind this table are in the [report of phase 1](../reviews/phase-1-report.md).

## Checks that could not be executed

| Check | Why | Who can do it |
| --- | --- | --- |
| Screen readers (NVDA, VoiceOver, TalkBack) | Needs a person who listens | Anybody with the [checklists](../accessibility/manual-checklists.md), best a daily user |
| High contrast on Windows | No Windows computer was available. System colors were checked in Firefox | Anybody with Windows |
| Real phones and tablets | No device was available. Sizes and touch were simulated | Owner |
| CI on GitHub | Nobody has checked a run there yet. The workflow was checked with GitHub's parser, and its commands ran locally and in the Linux container of CI | Owner, after the force push |
| Reference pictures on GitHub's runner | They were drawn in the pinned container of CI on a Mac. GitHub's arm64 runner has not compared them yet | Owner, with the first run |
| Reaction time with real visitors (INP) | There are no visitors yet | After the launch |

## Human reviews

| Review | Material | State |
| --- | --- | --- |
| Academic review | [Package for instructors](../curriculum/review-academic.md) | **Pending.** Nobody was asked yet |
| Translation review, Arabic | [Package for a bilingual reader](../curriculum/review-translation-ar.md) | **Pending** |
| Accessibility review | [Ten checklists](../accessibility/manual-checklists.md) | **Pending** |
| Student research | [Plan and sheets](../research/plan.md) | **Pending**, needs permission |
| Code review by a developer | [Report of the AI review](../reviews/phase-1-review.md) | **Pending** |

A review is finished only when a person has done it and is named with a date. After an academic or translation review, the status in the lesson file changes. A test prevents `human-reviewed` until then, and whoever records the review updates that test.

## For a new lesson, in addition

- [ ] The main sentence is true, has a source in the [claim table](../curriculum/claims-and-sources.md), and the passage was opened and read.
- [ ] The picture has listed limits ([analogies](../curriculum/analogies.md)).
- [ ] The learner predicts first, then sees the result.
- [ ] A new example tests whether the idea has moved.
- [ ] Each wrong answer explains the misconception behind it.
- [ ] Every program was really run, in every language shown.
- [ ] Simulation and code give the same results in a test.
- [ ] The [storyboard](../animations/storyboards.md) exists with all 13 fields.
