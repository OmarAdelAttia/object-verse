# 0024: A lesson fetches the code of the chosen language as one file, and shows it when it has arrived

Accepted, 2026-12-26.

## Context

[ADR 0022](0022-programming-languages.md) decided that the code of a programming language is loaded only when it is chosen. Until then every lesson brought its class and its programs in all three languages: 147 files in seven lessons. Java, C# and C++ would have added as much again each, 0.4 to 1.4 KiB per lesson after the start page.

Two things make this harder than it sounds. The bundler makes one file of every file that is imported on request, so a lesson would fetch six or seven small files for a language. And a learner can choose a language whose code has not arrived yet, in this tab or in another one. The texts of [ADR 0022](0022-programming-languages.md) explain the chosen language, so they must not change before its code does.

## Decision

- **One file for each lesson and language.** A plugin beside the Vite configuration, [`codeExamples.ts`](../../apps/web/codeExamples.ts), offers the code of a lesson in a language as one module, `virtual:code-examples/<lesson>/<language>`: the text of each file, by its path in the folder of the lesson. It accepts only names made of lowercase words, so it never reads outside `content/code-examples`.
- **Each lesson names a loader for every language** in its `examples.ts`, `() => import('virtual:code-examples/<lesson>/<language>')`. The type of `createCodeExamples` asks for every offered language, so a new language cannot be forgotten. `createCodeExamples` fetches a language once, keeps it, forgets a failed attempt and reads every file of the manifest when the language arrives, so a missing file shows at once.
- **The route fetches the chosen language with the lesson,** so a page opens with its code. It opens without it if the code does not arrive.
- **A lesson shows a newly chosen language when its code has arrived.** Until then it shows the language before, with the code and the texts about it (`useCodeToShow`). The parts of the page take the code from `useLessonCode()` and the language of their texts from `useLanguageAdapter()`, which follow the shown language, not the preference.
- **What did not arrive is said, and can be asked for again.** A note under each list of languages names the language that the lesson still shows and offers a button that tries again. While no language has arrived, the note stands where the code would be. One status region per lesson tells screen readers, however many lists the page has.

## Alternatives

- **One file for each class and program,** with `import.meta.glob`. Up to seven requests per lesson and language, and each lesson grew by 1.1 to 2.3 KiB instead of shrinking, because every small file is compressed alone and the list of loaders has 21 entries.
- **Groups of the bundler** (`codeSplitting.groups`) for each language. They join the files, but leave a stub of 64 bytes for each of them, so the number of requests stays.
- **JSON files fetched with `fetch`.** One file per language as well, but the security policy, the caching, the check of the content and the dev server would need code of our own, which the module loader already has.
- **The loaders of all lessons in the router.** No preload helper in the lessons, but the start page would carry an entry for every lesson and language, 7 × 3 today and 64 × 6 when the curriculum is complete.
- **Changing the texts at once.** The code and its explanation would disagree for a moment, and for good when the code does not arrive.

## Consequences

- A learner of Python never downloads the code of TypeScript or JavaScript. A language is one file of 0.7 to 1.5 KiB, and Java, C# and C++ add nothing to a lesson that does not show them.
- A lesson fetches two more small files: its manifest with the loaders, about 0.6 KiB, and a stub of 84 bytes that the router imports. Both arrive with the lesson, so its language file can start before the lesson has arrived.
- The start page has 0.6 KiB more script, in English and in Arabic, because the helper of Vite that preloads files is now shared with the lessons and comes as a file of its own. The cost stays the same with every lesson and language ([sizes](../performance/budgets-and-results.md#downloads)).
- A test that chooses another language has to wait for its code, as the [traps](../../AGENTS.md#when-you-test) say.
