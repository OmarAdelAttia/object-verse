# 0009: Design tokens in TypeScript, rendered to CSS

Accepted, 2026-12-19

## Context

Twelve appearances are planned, and each has to meet the contrast requirements. Contrast can only be calculated if the colors exist as data.

## Decision

`packages/design-tokens` contains every theme as a typed object with 36 color roles. A script writes them as CSS variables into `tokens.generated.css`. Components use only these variables.

- `CONTRAST_REQUIREMENTS` lists which role stands on which background and how much contrast it needs. A test checks every theme.
- In the forced colors mode of Windows, every role is mapped to a system color.
- A test fails if the generated file is out of date.

## Alternatives

- **Variables only in SCSS.** Nothing to generate, but contrast would have to be checked by eye.
- **Figma as the source.** The free plan allows one mode per variable collection, so light and dark would not even fit.

## Consequences

- A new theme is one file, one line in `registry.ts` and its name in each language. If its contrast is too low, the test names the pair of colors.
- Colors are decided in the code. The Figma file shows screens and no tokens.
