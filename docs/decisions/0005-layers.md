# 0005: Layers in the web app, checked by the linter

Accepted, 2026-12-19

## Context

The code is organized by features. During the review, stores turned out to import from a feature, and features from the application shell. Nothing had stopped that.

## Decision

Eight layers, lowest first. A file may import from its own layer and from lower ones.

`domain` → `i18n` → `services` → `components` → `stores` → `hooks` → `features` → `app`

ESLint enforces this with one list in `eslint.config.js`. An import upwards fails the build.

Features may use each other. The lesson and the landing page both draw cars with `features/visualizer`.

## Alternatives

- **Only a convention.** We had that, and it was broken within a day.
- **One package per feature.** Strong borders, but a lot of files for eleven thousand lines of code.

## Consequences

- The direction of every dependency is known without reading the code.
- Moving a file sometimes means deciding where it really belongs. `lessonProgress.ts` moved to `domain` that way.
