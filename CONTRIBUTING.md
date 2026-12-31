# Contributing

For everybody who changes code, texts or pictures of ObjectVerse.

> **Before outsiders can contribute,** the owner has to choose a [license](docs/deployment/github.md#license) (B-07). Until then this page describes how we work.

## Set up

You need [Node.js](https://nodejs.org) 24 or newer, [pnpm](https://pnpm.io), `python3`, the JDK 25, for example [Eclipse Temurin](https://adoptium.net) 25, and the [.NET SDK](https://dotnet.microsoft.com/download/dotnet/10.0) 10. Python, Java and .NET run the example programs in the tests, and the tests name the JDK that they need when `javac` is missing or older, and the SDK when `dotnet` is missing or lists no SDK 10. Without the right to install pnpm, write `npx pnpm` instead of `pnpm` everywhere.

```sh
pnpm install
pnpm exec playwright install   # the browsers for the tests
pnpm dev                       # http://localhost:5173
```

`pnpm install` also switches on two checks before each commit: one for the changed files and one for the message. If `.git` was created after the install, run `pnpm exec husky` once. `git config core.hooksPath` then answers `.husky/_`.

## A change from start to end

1. **Pick something** from the [backlog](docs/product/backlog.md), or describe the problem first. Say what a learner will notice.
2. **Create a branch from `develop`:** `feature/<name>` for a feature, `fix/<name>` for a defect, for example `feature/vehicle-family` or `fix/quiz-focus`. CI runs on every push to such a branch, to `develop` and to `main`. Work collects in `develop`, and `main` receives it only after its checks pass.
3. **Write the test with the code.** For a defect, write the test first and watch it fail.
4. **Update the documents** that describe what you changed. `pnpm docs:check` finds broken links and quotations of code that no longer exists.
5. **Run the checks:** `pnpm verify`. If something looks different, also compare the pictures: `pnpm test:visual` on a Mac with Apple silicon, `pnpm test:visual:linux` anywhere with Docker, Podman or nerdctl. [Look at every changed picture](docs/testing/strategy.md#reference-pictures).
6. **Commit** in the form of [Conventional Commits](https://www.conventionalcommits.org): `feat: add the bank machine`, `fix: keep the focus after the quiz`, `docs: …`, `test: …`, `refactor: …`.
7. **Open a pull request** against `develop`. Its template asks what changes for a learner, how to try it, and which checks ran. Add pictures before and after if it is visible. Small requests are reviewed faster and better.
8. **Somebody else reviews it.** It is finished when it meets the [Definition of Done](docs/product/definition-of-done.md).

Where to begin for common changes is listed in the [architecture overview](docs/architecture/overview.md#where-to-change-something).

## Code

- **Rules of the taught world** (cars, the bank, the meter, the coffee machines, the light switch, the vehicles, the tickets, the ways to pay and the media player) belong into `packages/simulation-engine`. A component never decides what happens.
- **Components draw a recorded step.** They do not keep what can be calculated, and they ask the simulation for limits such as the top speed.
- **A lesson** lives in its own folder in `apps/web/src/features/lessons`. It imports nothing from another lesson, and gives the shared lesson page the parts it asks for ([adding a lesson](docs/curriculum/lesson-format.md#adding-a-lesson)).
- **Layers:** A file imports only from its own layer and the ones [before it](docs/architecture/overview.md#layers-of-the-web-app). The linter checks this.
- **Types:** No `any` and no `!`. A type assertion is fine only where data comes from outside, such as JSON.
- **An interface needs a second implementation,** at least in the tests. Otherwise a function is enough.
- **Names say what something is,** comments say why it is so.
- **Styles** use tokens for every color, space, size and time. Write `margin-inline-start` and not `margin-left`, so that Arabic works as well.
- **A control that disappears when it is pressed** hands the focus on ([ADR 0013](docs/decisions/0013-continue-at.md)).
- **Movement** needs a [storyboard](docs/animations/storyboards.md) first, has an end, can be paused, and is never the only place where something is said.

**A new library** needs a reason that is stronger than its size and its upkeep. Check its license, whether it is maintained, and what `pnpm budget` says. Larger ones get a [decision record](docs/decisions/README.md).

## Texts in the app

- No text in the code. Every text has a key in the dictionaries of **all** available languages.
- Write whole sentences. Never put one together from pieces, because other languages have another order of words.
- Short sentences and everyday words. Explain a technical term before using it.
- An error message says what happened and what to do now. It does not blame.
- Never say that something was executed, reviewed or measured if it was not.

How to write and translate lessons is described in the [lesson format](docs/curriculum/lesson-format.md#writing-a-lesson). Every statement needs a source that you have opened and read, entered in the [claim table](docs/curriculum/claims-and-sources.md).

**If a reviewed text changes,** its status goes back to `draft`, because the review was about another text.

## Documents

- One topic in one place. Link to it instead of repeating it.
- Copy facts from the code and numbers from a real run, with its date.
- Prettier joins lines in Markdown. Use a list or an empty line where a new line matters.

## Reporting problems

- **A barrier** that keeps somebody from finishing a lesson is critical. Name the step, the browser and the assistive technology.
- **A mistake in the content:** Quote the sentence and, if you can, a source that says it better.
- **A security problem:** Not in public. See [SECURITY.md](SECURITY.md).
