# For AI assistants

How to continue this project in a new session. People find their rules in [CONTRIBUTING.md](CONTRIBUTING.md). Those rules apply to you as well.

## Read first

| # | File | Why |
| --- | --- | --- |
| 1 | [PROGRESS.md](PROGRESS.md) | Where the last session stopped, what is open, what comes next |
| 2 | [PROJECT_SPEC.md](PROJECT_SPEC.md) | The brief of the owner, 42 chapters. Read at least the ones your task touches. Never change this file |
| 3 | [ROADMAP.md](ROADMAP.md) and [backlog](docs/product/backlog.md) | What belongs to which phase |
| 4 | [Architecture](docs/architecture/overview.md) | How it is built, and where to change what |
| 5 | [CONTRIBUTING.md](CONTRIBUTING.md) | Rules for code and texts |

All other documents are listed in [`docs/`](docs/README.md).

## Limits set by the owner

These come from the brief. A task never overrides them, only the owner does.

**Ask before you**

- publish, deploy, push, upload or buy anything. This includes sending code or texts to an online service. **One exception, allowed by the owner on December 22, 2026:** finished and checked milestones are committed and pushed to the repository on GitHub, and reach `main` after CI passed there. A force push, a deleted branch on GitHub, and changes of the visibility or the license still need the owner.
- invite, contact or record people.

**Never**

- invent a source, quotation, DOI, number, measurement, test result or participant.
- call an AI review a human review. Reviews by people stay _pending_ until a person is named with a date.
- claim conformance with WCAG because the automated checks are green.
- present simulated or recorded output as real execution, or unfinished work as finished.
- show unfinished features in the navigation.
- execute code of learners on the server of the app. That needs a security design and a review first.
- collect personal data, or send anything about learners to another server. External analytics stay off.
- put credentials into the repository or the browser.
- use a font, picture or sound without a clear license. Add new ones to [ATTRIBUTION.md](ATTRIBUTION.md).

**If two goals conflict,** the order is: correct teaching, working functions, look, meaningful movement, accessibility, clean architecture, maintainability, tests, speed, languages.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm install` | Once, and after a change of `package.json` |
| `pnpm dev` | App with live updates on port 5173 |
| `pnpm test` | Fast tests while you work |
| `pnpm verify` | All checks except pictures. Port 4173 must be free |
| `pnpm test:visual` | Compares pictures, on a Mac with Apple silicon |
| `pnpm test:visual:linux` | Compares pictures in the Linux container of CI. Needs Docker, Podman or nerdctl |
| `pnpm tokens:build` | After a change of a color, size or time in `packages/design-tokens` |
| `pnpm format` | Formats everything |

More are in the [testing strategy](docs/testing/strategy.md#commands).

## A phase from start to end

**Before**

1. Read the files above and look at the code as it is.
2. List what the phase depends on. Read the official documentation of every tool you will use, in the version that is installed.
3. Write acceptance criteria that can be checked, and name the risks.
4. Cut the work into items of the [backlog](docs/product/backlog.md).

**During**

5. Keep the app running. Write tests, both languages and documents together with the code, not afterwards.
6. Look at the result in a real browser: phone and desktop, light and dark, English and Arabic, keyboard only, without movement.
7. Prove that a new test can fail. Break the code once and watch.

**After**

8. Review the code from the points of view of the [last review](docs/reviews/phase-2-polymorphism-review.md). Repair everything critical and high.
9. Run `pnpm verify`, `pnpm test:visual`, `pnpm test:visual:linux` and `pnpm audit`. Keep the numbers.
10. Write a report like the [last one](docs/reviews/phase-2-polymorphism-report.md): features, decisions, files, commands, tests, coverage, accessibility, speed, pictures, review, human reviews, limits, remaining work, next phase.
11. Update [PROGRESS.md](PROGRESS.md), [ROADMAP.md](ROADMAP.md), the backlog and the [changelog](CHANGELOG.md).

## Traps

Each of these has cost time once.

### When you change content or rules

| If you | then |
| --- | --- |
| change ids of steps, tasks or answers, or a rule of a simulation (cars, bank) | raise `VERSION` in `apps/web/src/services/progressRepository.ts`. Otherwise saved actions are replayed under other rules. A new lesson needs no new version, because each lesson stores its own entry |
| record a human review | change the status in both lesson files, the test in `content.test.ts` that forbids it, and the footer (`shell.footer`), which says that texts are drafts |
| add a lesson | follow [adding a lesson](docs/curriculum/lesson-format.md#adding-a-lesson). Three shared places need it: the types of the dictionaries in `i18n.ts`, the reset of its session and of its other stores in `apps/web/test/setup.ts`, and its module in `content/curriculum/modules.json` |
| write a text about the code | write it once for each programming language only where they differ, as `{ "python": …, "typescript": …, "javascript": …, "java": …, "csharp": … }`, and keep it neutral otherwise ([ADR 0022](docs/decisions/0022-programming-languages.md)). A shared text that names a language, or a variant that names another one, fails `content.test.ts` |
| add a source that no concept cites | give it `languages` when only the learners of some programming languages need it. Otherwise every learner finds it at the end of the concepts. A cited source follows its citations, and `content.test.ts` refuses `languages` on it ([ADR 0025](docs/decisions/0025-sources-of-the-chosen-language.md)) |
| add a programming language | offer it only when it is complete: an adapter, the class and the programs of every lesson, a variant of every text that has variants, in every locale, a branch in every `{language, select}` and its checks in CI ([compatibility](docs/curriculum/language-compatibility.md)). Then read the neutral texts again: some are true only for the languages so far, such as `super`, which C# calls `base`. Where the language lacks a word that a lesson teaches, write what stands in for it and whether anything checks it, as JavaScript does ([ADR 0023](docs/decisions/0023-javascript-stand-ins.md)) |
| write a block comment `/* … */` in a program | open and close it on the same line. The code view colors one line at a time, so the later lines of a longer comment would look like code. `examples.test.ts` refuses it |
| switch on Chinese | `negotiateLocale` needs a rule, because `zh-HK` has to lead to `zh-TW` |
| change the small script in `index.html` | its hash in the security policy changes by itself, but not in a host configuration that was copied by hand |
| use a library that writes inline styles | the security policy refuses them. Only one empty style element of Motion is allowed, by its hash in `responseHeaders.ts` |

### When you write code

| Trap | What to do |
| --- | --- |
| A selector of Zustand that returns a new list renders without end | `useShallow`, as in `LessonRail.tsx` |
| `motion.div` breaks, because `MotionProvider` gives only the features we use | Use `m.div` inside `MotionProvider` |
| Motion's features are loaded lazily | Do not. A file that fails to arrive leaves new objects invisible. They come with the lesson ([ADR 0015](docs/decisions/0015-animation.md)) |
| The start page imports `motion/react` | It has a spring of its own. `pnpm budget` fails above 170 KiB |
| The React Compiler lint calls `timeline.current` a ref inside `useMemo` | Compute it in a function outside the component |
| Safari does not focus a button that is clicked | Never ask which element has the focus. Use `useContinueAt` |
| High contrast removes background colors | Draw with borders or system colors, and check the picture `forced-colors`. The plate that the browser paints behind text covers a border close to it, so a letter in a small circle needs a line that fits inside, as `.avatar` in `AssemblyStage.module.scss` has |
| Columns set inside a container query never appear | A container query cannot style its own container. Query the container and set the columns on an element inside it, as `.layout` in `MemoryStage.module.scss`. `styles.test.ts` refuses such a rule in every module |
| A measured position is off after a movement | `getBoundingClientRect` includes transforms, and the parts of a stage arrive with `translate`. Measure the layout with `offsetLeft`, `offsetTop`, `offsetWidth` and `offsetHeight`, as `laidOut` in `ArrowLayer.tsx` does |
| A text of a lesson shows its backticks or stars | Show every sentence of a lesson with `RichText`, and every heading inside a step. The title of a lesson, names of steps and buttons stay without marks, because the title of the tab and `aria-label` show them too. `lesson.spec.ts` finds a mark on every page of every lesson |
| A new example keeps its state after _Start the lesson over_ | Make the store that both parts of the transfer step share with `createTransferStore`, which starts over with the round of the session, also in another tab. `TransferStep` mounts its pictures again with each round, so what a picture holds for itself starts over by itself |
| A picture of a lesson shows code | Let the adapter spell it with `syntax` of its `LanguageAdapter`, never ask the picture for the language. Before, the pictures knew only Python and TypeScript, and JavaScript would have shown `override` |
| A lesson downloads the code of every programming language | Fetch each language in `examples.ts` with `() => import('virtual:code-examples/<lesson>/<language>')`, never with an import at the top. `codeArrival.test.tsx` refuses one |
| A part of a lesson shows code or names a language before its code has arrived | Take the code from `useLessonCode()` and the language from `useLanguageAdapter()`, which follow the language that the lesson shows, not the preference. Where code is missing, show `CodeArrival` |
| An optional property does not accept `undefined` (`exactOptionalPropertyTypes`) | Leave the property out |
| TypeScript 6, Sass 1 and intl-messageformat 12 look outdated | Their peers forbid the newer ones, see [ADR 0018](docs/decisions/0018-versions-and-supply-chain.md) |
| A package is younger than a day | pnpm refuses it (`minimumReleaseAge`). Wait, or let one version through with `minimumReleaseAgeExclude` and remove it afterwards |
| pnpm refuses a tool because of a "trust downgrade" | `trustPolicy: no-downgrade` does that on purpose. Do not override it without the owner. It stopped Lighthouse 13.9.0 on December 21, 2026 ([results](docs/performance/budgets-and-results.md#lighthouse)) |
| You build a lesson | Read what the [second](docs/curriculum/lesson-format.md#what-the-second-lesson-taught), the [third](docs/curriculum/lesson-format.md#what-the-third-lesson-taught), the [fourth](docs/curriculum/lesson-format.md#what-the-fourth-lesson-taught), the [fifth](docs/curriculum/lesson-format.md#what-the-fifth-lesson-taught), the [sixth](docs/curriculum/lesson-format.md#what-the-sixth-lesson-taught) and the [seventh lesson](docs/curriculum/lesson-format.md#what-the-seventh-lesson-taught) and the [third](docs/curriculum/lesson-format.md#what-the-third-programming-language-taught), the [fourth](docs/curriculum/lesson-format.md#what-the-fourth-programming-language-taught) and the [fifth programming language](docs/curriculum/lesson-format.md#what-the-fifth-programming-language-taught) and the [sources of B-68](docs/curriculum/lesson-format.md#what-the-sources-of-b-68-taught) taught first: numbers in messages, direction marks, animations started by a step, labels on frames, text twice the usual size, status messages, selectors in CSS modules, choices of the view, fades without movement, spaces between the parts of a line, beats, long code in narrow cards, the height of the workbench, rows for many objects, layouts that follow the size of the text, tails in forced colors, predictions that keep the work, sentences that agree with the earlier lessons, code on buttons, names in narrow trees, wholes that leave, predictions that say what their button does, gender in Arabic, and after it the lists of lessons in the documents, storyboards that the pictures contradict and letters in circles, then container queries on their own container, refs of parents, beats that are not set, the sign `#` in plurals, parts of a transfer step that share a state, refusals that differ by language, marks inside accessible names, outlines in the colors of the system, and preferences that tests set twice, then code that the pictures spell, words of the grammars, sentences about every method, and switches that wrap, then texts that expect an error while the program runs, names with their type, long outputs, binary names, fields set before `super`, old JDKs and tables of tests that stop at the language before, then shared texts that hold only for some languages, a second reading against the language, keywords and names of methods as code, names of code written as text, the sign of C# from right to left, initial values before the base constructor, members named like their class, tools built again for each test file, journeys in the new language and data that a laboratory changes, then passages that sum up their page, sources for a whole page, rows that name their source in words, passages that back only one form of a construct, rules that differ by language, and long words in the names of sections |

### When you test

| Trap | What to do |
| --- | --- |
| Playwright builds the app into the same folder as `pnpm preview` | Stop the preview first, and never run two test runs at once |
| The next run deletes `test-results` | Copy what you still need |
| A picture test stops at its first difference, and an update also rewrites later pictures | Look at **every** changed file before you keep it |
| Pictures differ between systems | Each has a folder `<platform>-<arch>`. Renew both: `pnpm test:visual:update` on a Mac and `pnpm test:visual:linux:update` |
| Playwright gets a new version | The image of both jobs in `ci.yml` that run browsers (tag and digest) and both sets of pictures change with it. `visual-linux.sh` refuses two different images. Dependabot proposes it alone for that reason |
| A second run of Playwright in a job container cannot start its web server | Vite reports another preview process for the project: the one that the first run stopped, kept as a zombie. Start the container with `--init`, as both jobs in `ci.yml` do, so that a first process collects what ends |
| The log of a job on GitHub needs a sign-in | Its annotations do not: `GET /repos/<owner>/<repo>/check-runs/<job id>/annotations`. A temporary step can write what it found as `::warning` |
| actionlint reports `ref is missing` for `$/` | It does not know the prefix yet. Run it with `-ignore 'ref is missing'` |
| Two tabs | The browser tells the other tab later, never the tab that wrote. Test with two pages in one context, as in `tabs.spec.ts` |
| A page change goes on after the click, and a removed car fades out first | Use `follow` from `apps/web/test/renderApp.tsx`, or `waitFor`. Repeat a new test under load, for example four runs at once |
| Links such as "Lesson" also match longer names | Ask for `exact: true` |
| A table of tests lists the programming languages one by one | Give a new language a row in it, or a test of its own beside it. Four tables stopped at JavaScript, and four labels of lessons 7.1 and 8.1 wrote `name: Type` in Java while every test passed. Compare the coverage with `develop`: a loader in `examples.ts` that no test calls marks a lesson that no test opens in that language |
| A test that chooses another programming language still finds the code of the one before | Its code arrives a moment later. Choose with `languageList()` in `renderApp.tsx` or `chooseLanguage` of the lesson driver, then wait with `findBy…`, `waitFor` or a Playwright assertion |
| Chromium emulates `forced-colors: active` | It only answers the media query and keeps every color. Judge high contrast in Firefox with `browser.display.document_color_use` set to 2, as `forced-colors.spec.ts` does |
| A picture looks fine at 390 pixels | The accessibility test also tries text twice the usual size on a phone, on every page of every lesson, in _Real life_ and _Developer_. Lay out in `rem`, so that columns stack when the text grows, and write code with `InlineCode`. Look at the result too: a name that breaks every three letters passes the test |
| A picture of a stage loses its frame after a change of the layout | A test that takes the stage as the parent of a part takes the new inner element instead. Use `stage` of the drivers in `tests/support/app.ts`, and compare the size of a changed picture with the old one |
| An animation that a step starts needs reference frames | Wait until the first frame exists, then freeze it with `freezeAt` from `visual.spec.ts`, and look at every frame |
| WebKit reports an error of the security policy after a screenshot | Playwright causes it. Two groups of tests switch the policy off for that reason, all others must not |

### When you use Git

| Trap | What to do |
| --- | --- |
| The hooks do not run | `pnpm install` installs them only where `.git` exists already. Run `pnpm exec husky` once. `git config core.hooksPath` then says `.husky/_` |
| GitHub's lines for a new repository | They append `# <name>` to `README.md`. Follow the [GitHub guide](docs/deployment/github.md) instead |
| A history that others may have fetched | Change it only with the owner. Keep the old state as a tag first, as `backup/first-push-2026-12-21` keeps the first push, and push with `--force-with-lease=<branch>:<expected commit>` |
| Where work goes | Into `feature/<name>` or `fix/<name>`, made from `develop` ([how](CONTRIBUTING.md#a-change-from-start-to-end)). Push it when it is finished and checked. `develop` takes it after CI passed on GitHub, and `main` takes `develop` after CI passed there too |
