# 0007: Lessons as JSON, validated in the tests

Accepted, 2026-12-19

## Context

Lessons are written in several languages, reviewed by people who do not program, and shown by components. The brief allows MDX or structured data.

## Decision

A lesson is one JSON file per language. Zod schemas describe it. The schemas run in the tests and never in the browser. Two kinds of inline markup are allowed, for emphasis and for code.

## Alternatives

- **MDX.** Comfortable for long texts. But every translation would contain components, a translator could break the page, and a test could not compare the structure of two languages.
- **Validation in the browser.** Zod would be downloaded by every visitor to check files that we wrote ourselves.
- **A content management system.** Needs a server. Planned for phase 6.

## Consequences

- A test compares the structure of all languages: same ids, same answers, same sources.
- Content cannot inject markup into the page.
- JSON is uncomfortable for long texts, because it has no line breaks. If that becomes a real obstacle for authors, a converter can produce the same JSON from another format.
- Version 1 of the schema fits one lesson. That is intended: the second lesson will show what they have in common.
