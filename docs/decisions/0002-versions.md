# 0002: Newest version of each tool that fits all others

Replaced by [0018](0018-versions-and-supply-chain.md) on 2026-12-20. Accepted, 2026-12-19

## Context

The brief asks for current, compatible, stable versions. In December 2026 the newest versions of some tools do not accept each other yet.

## Decision

Take the newest stable version, except where another tool we need rules it out.

| Tool | Used | Newer, but not used | Reason |
| --- | --- | --- | --- |
| TypeScript | 6.0 | 7 | `typescript-eslint` supports versions below 6.1 |
| ESLint | 9 | 10 | `eslint-plugin-jsx-a11y` accepts up to 9 |
| Sass | 1.109 | 2 | Vite 8 accepts version 1 |
| intl-messageformat | 12 | 13 | `i18next-icu` accepts versions below 13 |

The lockfile fixes every version. pnpm runs no install scripts of dependencies unless `pnpm-workspace.yaml` allows them. The only candidate so far, `@parcel/watcher`, is blocked because it is not needed.

## Alternatives

- **Newest of everything, with ignored warnings.** The accessibility rules of the linter would be the first to break, and nobody would notice.
- **Without `jsx-a11y`.** ESLint 10 would be possible, but these rules find real mistakes while writing.

## Consequences

- Automatic updates have to ignore the versions in the table until the reason is gone.
- The authors of ESLint no longer support version 9, and installing it prints a notice. ESLint only runs while developing and never reaches a visitor. It is replaced as soon as `jsx-a11y` accepts version 10 ([backlog](../product/backlog.md), B-09).
- When `typescript-eslint` supports TypeScript 7, this record is replaced.
