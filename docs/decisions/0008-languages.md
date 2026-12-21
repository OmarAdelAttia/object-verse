# 0008: Language in the address, fallback for whole pages

Accepted, 2026-12-19

## Context

Eight languages are planned, two are complete. Links have to work for people who read another language, and nobody should see a page that mixes two.

## Decision

- The first part of an address is the language: `/en/roadmap`, `/ar/roadmap`.
- Without it, the language used last decides, then the list of languages in the browser, then English.
- An address in a planned language leads to the same page in English with a notice.
- The fallback applies to a page and never to a single text. An available language must be complete, and tests enforce that.
- Each language is a file of its own and is loaded only when it is needed.
- Arabic uses Western digits, so that a number in a sentence looks like the same number in the code.

## Alternatives

- **Language only as a setting.** A shared link would open in a different language than the sender saw, and search engines would find one language only.
- **Fallback for each text.** Easy to configure. It hides missing translations and produces Arabic pages with English sentences in the middle.

## Consequences

- Switching the language keeps the page and the state of the lesson.
- A language is either finished or not offered. There is no half-translated Arabic or French.
