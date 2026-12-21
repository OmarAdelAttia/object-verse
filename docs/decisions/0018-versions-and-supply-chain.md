# 0018: Newest compatible versions, ESLint 10, and a waiting time before installing

Accepted, 2026-12-20. Replaces [0002](0002-versions.md).

## Context

[0002](0002-versions.md) kept ESLint 9, because `eslint-plugin-jsx-a11y` accepts no newer version. The ESLint team lists version 9 as end of life since 2026-08-06 ([version support](https://eslint.org/version-support/), read in [its source](https://github.com/eslint/eslint.org/blob/main/src/pages/version-support.md) because the site did not answer from our network), and the registry marks 9.39.5 as deprecated. That plugin has had no release since 2024-10-26.

A stolen npm account can publish a harmful version of a popular package. Such versions are usually found and removed within a day ([pnpm](https://pnpm.io/supply-chain-security)).

## Decision

Take the newest stable version, except where another tool rules it out:

| Tool               | Used  | Newer | Reason                                                |
| ------------------ | ----- | ----- | ----------------------------------------------------- |
| TypeScript         | 6.0.3 | 7.1.2 | `typescript-eslint` 8.77 requires a version below 6.1 |
| Sass               | 1.109 | 2.2   | Vite 8.4 declares `sass` 1.70 or a later 1.x          |
| intl-messageformat | 12.2  | 13.0  | `i18next-icu` 2.7 requires a version below 13         |

ESLint 10 runs with [`eslint-plugin-jsx-a11y-x`](https://github.com/eslint-community/eslint-plugin-jsx-a11y-x), a continuation of the old plugin by the ESLint community organization. Its strict rule set has 32 of the 33 old rules. The missing one, `label-has-for`, was deprecated and switched off. Its releases are built by GitHub Actions with provenance, and `npm audit signatures` verified them.

| Setting in `pnpm-workspace.yaml` | Effect |
| --- | --- |
| `minimumReleaseAge: 1440` | A version is installed only when it is a day old. Because it is set explicitly, pnpm fails instead of taking a younger one |
| `trustPolicy: no-downgrade` | A version with weaker evidence of its origin than an earlier one is refused, for example one without provenance after releases with it |
| `allowBuilds` | Dependencies run no install scripts, except reviewed ones. So far none is allowed |

pnpm also takes the dependencies of dependencies only from the registry (`blockExoticSubdeps`, on by default). Dependabot proposes updates once a week, a week after their release. Security updates do not wait.

## Alternatives

- **Staying on ESLint 9.** It receives no repairs, not even for security.
- **ESLint 10 with the old plugin and an ignored warning.** Works by chance. Nobody tests the combination.
- **No accessibility rules.** They find real mistakes while writing.
- **A minimum age of a week in pnpm.** Would refuse the current versions of Vite and `typescript-eslint`, which are younger. The week comes from Dependabot instead.

## Consequences

- A repair that is younger than a day cannot be installed. If it is urgent, `minimumReleaseAgeExclude` lets that one version through. Remove the entry afterwards.
- The plugin is young (version 0.2). If the old one supports ESLint 10 again, we compare both and choose.
- This record is replaced when TypeScript 7 becomes possible. Until then Dependabot ignores TypeScript 6.1 and later (`.github/dependabot.yml`). It had proposed 7.0.2 on December 21, 2026, and `typescript-eslint` 8.77.0, the newest version on December 22, still accepted only versions below 6.1.
