# Internationalization

How ObjectVerse speaks several languages, and how to add the next one. The reasons are in [ADR 0008](../decisions/0008-languages.md).

## State

`pnpm i18n:report` counts the texts and the lessons behind this table, and it fails if a language that visitors can choose is incomplete. The counts grow with every lesson, so they stay in the report and not here.

| Language | Code | Direction | State | Translation review |
| --- | --- | --- | --- | --- |
| English | `en` | Left to right | Available | Original |
| Arabic | `ar` | Right to left | Available, with every interface text and every open lesson | Translated by AI, review by a person pending |
| French, German, Spanish | `fr`, `de`, `es` | Left to right | Planned for phase 2 | – |
| Japanese, Simplified and Traditional Chinese | `ja`, `zh-CN`, `zh-TW` | Left to right | Planned for phase 2 | – |

**Complete and reviewed are different things.** A translation can have every text and still be wrong. That is why the report has a column for each.

## How it works

| Question | Answer | Where |
| --- | --- | --- |
| Which language does a page have? | The first part of the address decides, `/ar/roadmap` | [`router.tsx`](../../apps/web/src/app/router.tsx) |
| What if the address has no language? | The language used last, then the list of the browser, then English | [`locales.ts`](../../apps/web/src/i18n/locales.ts) |
| What if a language is only planned? | The same page in English, with a notice | `router.tsx`, `PlannedLocaleNotice.tsx` |
| Where are the texts? | Interface and cars: `apps/web/src/locales/<code>/ui.json`. Words that only the pictures of one lesson need: `apps/web/src/locales/<code>/<lesson>.json`. Lessons and module names: `content/` | [Lesson format](../curriculum/lesson-format.md) |
| When are they downloaded? | Only the language of the page, as a file of its own. The dictionary of a lesson comes together with the lesson | [`i18n.ts`](../../apps/web/src/i18n/i18n.ts), `router.tsx` |
| How do search engines find the other version? | Every page links to its translations with `hreflang` | `usePageMeta.ts` |

Switching the language keeps the page, the cars, the position in the recording and every answer. A browser test proves it.

## Rules for texts

**Whole sentences.** A sentence is never put together from pieces in the code, because the order of words differs. Values are placed inside the message:

```json apps/web/src/locales/en/ui.json
"unaffected": "{count, plural, one {Car {cars} did not change.} other {Cars {cars} did not change.}}"
```

**Plural forms belong to the language.** The messages use the ICU format. English needs two forms here. Arabic has six categories. This message needs three of them, for one car, for two cars and for more:

```json apps/web/src/locales/ar/ui.json
"unaffected": "{count, plural, one {لم تتغيّر السيارة {cars}.} two {لم تتغيّر السيارتان {cars}.} other {لم تتغيّر السيارات {cars}.}}"
```

**The sign `#` inside a plural is the count.** ICU replaces it with the number that chose the form, so `object #{jar}` inside a plural would say "object 12" for object 2 when the count is 1. A sign that is meant as a sign is quoted, `object '#'{jar}`. A test in [`i18n.test.ts`](../../apps/web/test/i18n.test.ts) refuses every message that puts an unquoted `#` right before an argument.

**Lists** are joined by the browser (`Intl.ListFormat`): "A, B, and C" in English, "A وB" in Arabic.

**Digits:** Arabic texts use Western digits. The number in a sentence then looks like the same number in the code beside it.

**Numbers in a sentence** are formatted in the code before they go into a message, with `Intl.NumberFormat(formattingLocale(locale))`, as [`amounts.ts`](../../apps/web/src/features/lessons/encapsulation/amounts.ts) does: "1,500" in English and in Arabic. A simple argument of a message would be written as `String` writes it, without separators.

**Numbers that learners type** can arrive with Arabic-Indic digits from an Arabic keyboard, with separators, a typographic minus or invisible direction marks. `parseAmount` in the same file reads all of them and refuses everything else.

**Technical terms:** The English word stands next to the native one in the lesson. Students meet it in lectures, exams and error messages. The table of terms is part of the [translation review](../curriculum/review-translation-ar.md).

**Keys are checked by the compiler.** `t('shell.roadmp')` does not compile. The dictionary of a new lesson has to be added to `CustomTypeOptions` in `i18n.ts`, otherwise its keys are unknown:

```ts apps/web/src/i18n/i18n.ts
resources: {
  ui: typeof ui;
  'classes-and-objects': typeof classesAndObjects;
  encapsulation: typeof encapsulation;
  abstraction: typeof abstraction;
  inheritance: typeof inheritance;
  polymorphism: typeof polymorphism;
  'object-relationships': typeof objectRelationships;
  'names-and-objects': typeof namesAndObjects;
};
```

## Right to left

| Topic | Rule |
| --- | --- |
| Layout | Only logical properties in the styles, such as `margin-inline-start`. The same stylesheet serves both directions, and Stylelint refuses `left` and `right` |
| Code, file names, output | Always left to right, with `dir="ltr"` |
| Values inside a sentence | Separated with `<bdi>` or placed by the message, so that "10 km/h" does not swap its parts |
| Cars and roads | A car always drives to the right, in every language |
| Timeline | Runs from left to right, like the controls of a media player |
| Arrow keys in tabs | Follow the reading direction |
| Line height | Arabic lines are higher, because the letters carry marks above and below |

## Tests

| Danger | Test |
| --- | --- |
| A text is missing or empty | `i18n.test.ts` compares all keys of every dictionary |
| A message uses a value that the code does not provide | `i18n.test.ts` parses every message and compares the values |
| Arabic plural forms are wrong | `i18n.test.ts` checks one, two and five |
| A translated lesson has another structure or another right answer | `content.test.ts` compares the skeletons |
| Something is cut off | Every page at 320 pixels, and with large text and wide spacing, in both languages |
| Text stands on the wrong side | `preferences.spec.ts` and the pictures of the Arabic pages |
| Something stays in English | Nothing finds this automatically. It is a question in the translation review |

## Switching on a language

1. Copy every file in `apps/web/src/locales/en/` to the folder of the new language and translate every value. Use the plural forms that the language has.
2. Translate `content/curriculum/en.json`.
3. Translate `content/lessons/<lesson>/en.json` of every lesson. Keep every `id`, `correct`, `concept`, `program`, `sources` and `englishTerm`, and translate every variant of a text for the programming languages. Set `translation` to `ai-translated` or leave the file out until a person has written it.
4. Set the status to `available` in `locales.ts` and adjust the test that lists the available languages.
5. Add the language to the lists in `accessibility.spec.ts`, `budget.spec.ts` and `tests/support/app.ts`.
6. Run `pnpm verify`. It says what is missing.
7. Look at every page at 320, 390, 768 and 1440 pixels.
8. Give a copy of the [translation review](../curriculum/review-translation-ar.md) to somebody who speaks both languages. Only then may the status become `human-reviewed`.

## What each planned language needs

| Language | Watch out for |
| --- | --- |
| French | A narrow space before `:`, `;`, `!` and `?` that must not break. Texts are usually longer than in English |
| German | Long compound words. Switch on hyphenation and test the buttons |
| Spanish | `¿` and `¡` at the beginning. Texts are usually longer than in English |
| Japanese | No spaces between words, so line breaks need attention. No italics. The present fonts have no Japanese letters |
| Chinese | Two scripts with different letters and partly different terms, so one file cannot be made from the other by a program alone. The present fonts have no Chinese letters |

Fonts for Japanese and Chinese are large. They have to be split into parts, so that a page loads only the letters it shows, and the [budget](../performance/budgets-and-results.md) has to be measured for each language.

The search for a suitable language compares `fr-CA` with `fr`. For Chinese that is not enough: `zh-Hant` and `zh-HK` should lead to Traditional Chinese, and a plain `zh` to Simplified Chinese. `negotiateLocale` needs a rule for that when Chinese is switched on.

## Later

- **Terminology preference** (phase 2): native terms, native with English, or English with a native explanation. The lesson files already contain both words.
- **Two languages side by side** (phase 7): possible because all languages have the same structure and ids.
