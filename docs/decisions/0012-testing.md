# 0012: Real browsers for journeys, budgets and pictures

Accepted, 2026-12-19. The paragraph about reference images is replaced by [0019](0019-reference-pictures.md)

## Context

A simulated browser is fast, but it has no layout, no focus rings and no download sizes. Those are the things that broke most often during development.

## Decision

| Question | Tool |
| --- | --- |
| Are the rules right? | Vitest, without a browser |
| Does a component react correctly? | Testing Library with the whole app: real routes, texts and stores |
| Can a person finish the lesson? | Playwright in Chromium, Firefox and WebKit, against the production build |
| Is something obviously inaccessible? | axe-core in Chromium, on every page in both languages and themes, and in the states that appear only after an action |
| Did the appearance change? | Screenshots, compared with reference images |
| Is the download small enough? | The real transfer, measured in Chromium |

Every browser test also fails on a script error, on a blocked resource and on a request to another server.

Reference images belong to one operating system, because fonts are drawn differently. Those for macOS are in the repository. Those for Linux are made by a manual CI job and have to be looked at by a person before they are committed.

## Alternatives

- **Budgets from the bundler output.** Misses fonts and everything that is loaded twice or too early.
- **Screenshots from a paid service.** Comfortable, but it sends pictures of the app to somebody else.

## Consequences

- The complete check takes one to two minutes on the computer of the owner.
- Reference images have to be renewed after intended changes. Whoever does that looks at them first.
