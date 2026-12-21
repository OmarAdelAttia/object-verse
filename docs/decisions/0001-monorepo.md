# 0001: One repository with packages that are used as source code

Accepted, 2026-12-19

## Context

The app, the simulation, the language adapters and the content rules change together, but they have different owners in mind: the simulation must never depend on React, and later a Python API will join.

## Decision

A pnpm workspace with one app (`apps/web`) and four packages: `simulation-engine`, `language-adapters`, `educational-content`, `design-tokens`. Packages export their TypeScript files directly. There is no build step for packages. Imports name the file with its extension, so that Vite, Vitest and plain Node can all read them.

A package exists only if something outside the web app uses it, for example tests, scripts or a future API. Components therefore stay inside the app. `packages/ui`, `animation-engine`, `api-client`, `shared-types` and `testing-utils` from the brief are not created until there is something to put into them.

## Alternatives

- **Everything in one app.** Simpler today, but nothing would stop the simulation from importing React.
- **Compiled packages with a task runner.** Useful for large teams. Here it would add waiting time and configuration and solve no problem.

## Consequences

- A change in a package is visible in the running app at once.
- `pnpm typecheck` checks every package with its own settings. The simulation compiles without any browser types.
- The packages cannot be published to npm as they are. That is not planned.
