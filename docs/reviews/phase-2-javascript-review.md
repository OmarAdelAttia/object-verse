# Review of phase 2: JavaScript as the third programming language

**This is a self-review by AI.** The same AI added JavaScript and reviewed it from the points of view that the owner asked for: architecture, academic accuracy, accessibility, security and performance, and in addition frontend, rules, tests, motion and translation. No architect, professor, accessibility specialist, security engineer, translator or other person has reviewed it. Their reviews are [pending](../product/definition-of-done.md#human-reviews).

**Date:** December 26, 2026. **Object:** The first part of B-17: the JavaScript adapter, the 7 classes and 40 programs in JavaScript, a JavaScript text for each of the 130 texts with variants in English and Arabic, the branches of the dictionaries, and every change outside them that JavaScript needed, after the [review of lesson 8.1](phase-2-names-and-objects-review.md) and B-64. The severities are those of the [phase 1 review](phase-1-review.md#how-to-read-the-tables), and the numbers start with J, so that they do not mix with earlier findings.

**Result:** No known critical or high defect is left. The review found three medium defects and repaired all three: the pictures of five lessons knew only Python and TypeScript and would have shown JavaScript wrongly, a text of lesson 5.1 had said since December 24 in every language that `brake` goes through a helper that it never calls, and the first JavaScript text about overriding in lesson 6.1 said that every method can be overridden. Of eight low findings, five are repaired, three of them older than JavaScript. Three stay open for B-65 and B-66, because the list of languages changes the same files and pictures. Four findings concern what was there before JavaScript, listed [at the end](#found-in-earlier-lessons).

## Principal software architect

JavaScript is the third language of [ADR 0022](../decisions/0022-programming-languages.md), and the first that lacks words the lessons teach: interfaces, `protected`, `override` and declared types. [ADR 0023](../decisions/0023-javascript-stand-ins.md) decides what the lessons write instead, comments and conventions, and makes the tests compare them with the TypeScript code. The adapter of JavaScript writes the shared statements with `writeIn(dialect)`. TypeScript uses the same writer and differs only in its dialect: the comment after a call that the compiler refuses, the comment after a write to a read-only property, and the declaration of a name that refers to nothing. The registry offers a language as soon as its adapter is listed, and the type `ProgrammingLanguageId` then makes the schema and the compiler find every text that lacks it, so the adapter and all its texts came in one commit.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| J1 | Medium | The pictures of five lessons asked which language they showed and knew only Python and TypeScript. A third language would have shown the word `override` in lesson 6.1, which JavaScript does not have, and lost the semicolon of a statement in lesson 5.1 | `coffeePicture.ts`, `familyPicture.ts`, `checkoutPicture.ts`, `assemblyPicture.ts`, `memoryPicture.ts`, and the labs and states of lessons 5.1 to 8.1 | `syntax` of `LanguageAdapter`: each adapter spells the end of a statement, the value that refers to nothing, private members, new objects, declarations, the first line of a class, the clause of the base class, the constructor, the call of the base constructor, the mark of a method that overrides, and appending to a list. No picture asks for the language any more | `adapters.test.ts` checks the syntax of each adapter. Python and TypeScript show the same code as before. `assembly-developer.png` differs in nine pixels on macOS, because each room label became one run of text, and the Linux picture stayed within the threshold |

## Senior frontend engineer

The switch of the language shows three buttons, in a row down to a width of 320 pixels, in both languages of the interface and with large text. The page keeps the texts of the chosen language with `inProgrammingLanguage`, as since B-64, so the new language needed no new code there.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| J2 | Low | With the largest text on a phone, the choices of a segmented control wrap. The choice that wrapped stood alone at the start of its row and left the rest of the control empty, so the control no longer read as one piece. The five ways to pay in lesson 6.1 showed it since that lesson, and the third language would have shown it in the switch | `SegmentedControl.module.scss` | Each choice grows to share its row. While the choices fit on one line, nothing changes. The [design system](../design/design-system.md) says how the control wraps | `payments-phone.png` on both platforms. The switch measured from 320 to 1,360 pixels with the usual, large and largest text |

## Senior backend engineer

The 7 classes and 40 programs are plain ECMAScript 2022 modules, which Node.js 24 runs without a compiler. `examples.test.ts` runs each and compares what it prints with the manifest, as for Python and TypeScript. Every parity test now gives the same requests to the engine and to the classes in all three languages. Where TypeScript refuses a line before the program runs, the JavaScript program runs it, catches the `TypeError` or `ReferenceError` and prints its name, which the test compares with the code panel.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| J3 | Low | The tokenizer of TypeScript left `extends`, `function`, `instanceof`, `of`, `override`, `protected`, `type` and `void` uncolored, and colored `super` as a function, although lessons 5.1 and 6.1 are about these words. It showed when the grammar of JavaScript was compared with it | `typescript.ts` | They are keywords now, and `super` looks like `this`, which it resembles | `adapters.test.ts`. The pictures passed without new baselines on both platforms: in the dark theme a keyword differs too little from plain code for the comparison to count it, and no light picture shows these words |
| J4 | Low | The contracts that the JavaScript programs write as comments were read by no test, so a comment could name a member that the class does not have. The first repair compared the regions `contract` of `coffee.js` and `payments.js` with the TypeScript interfaces. The review then found two short programs, `bulbs.js` in lesson 4.1 and `ask-type-right.js` in lesson 6.1, that write their contract in one line, which that test did not read. ADR 0023 even said so for `Bulb` | `test/javascript.ts`, `coffee-parity.test.ts`, `payment-parity.test.ts` | `contractOf` reads both forms and pairs each JavaScript program with its TypeScript twin of the same name, so a test sees a member that differs and a program in which only one of the twins writes the contract | Three deliberate breaks each fail one test: a renamed member in the comment about bulbs, a removed line in `ask-type-right.js`, and a renamed interface in `bulbs.ts` |

## Security engineer

JavaScript brings no new kind of input. The programs are shown and never run in the browser ([ADR 0011](../decisions/0011-no-code-execution.md)). Only the tests run them, with the Node.js of the test run, from files of the repository. gitleaks found nothing in the 182 new and changed files of the milestone, 23 of them pictures, nor in its commits, a search for personal data and local paths found nothing either, and `pnpm audit` found no known vulnerability and no deprecated package. No package was added.

## QA automation engineer

The unit and component tests grew from 1,209 to 1,347: 94 more in `examples.test.ts`, which runs the 47 files of JavaScript, 26 in the parity tests, 8 for the adapters and 10 in the tests of the lessons. The journeys of the bank, the vehicles and the assembly laboratory read the code in TypeScript and then in JavaScript and answer the quiz with the texts for JavaScript, and the journey of the preferences switches to JavaScript. The rules of the content refuse a text with variants that lacks JavaScript, names another language or gives every language the same text.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| J9 | Low | No reference picture shows code in JavaScript. Unit tests check how it is colored, and the journeys read its texts, but no picture would show a mistake in its layout | `visual.spec.ts` | **Repaired afterwards** as B-65 on `feature/language-list`: `code-javascript.png` shows the class of lesson 2.1 in JavaScript on both platforms | `pnpm test:visual` |

## Accessibility specialist

The switch is a group of radio buttons, so the arrow keys reach the third choice like the other two, and a screen reader announces it as one of three. The automatic checks find no violation on any page that they open, in both languages and themes, also with large text, in _Real life_ and in _Developer_. No finding beyond J2.

## Performance engineer

Each lesson loads the classes and programs of every offered language, because the code examples are bundled with the lesson.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| J10 | Low | JavaScript added 0.4 to 1.4 KiB of script to each lesson after the start page in English and 0.5 to 1.4 KiB in Arabic, and 0.4 KiB to the start page, because the registry with every adapter loads with every page. Java, C# and C++ would add as much each | `examples.ts` of each lesson, `registry.ts` | **Repaired afterwards** for the lessons as B-65 on `feature/language-list`: a lesson downloads the code of the chosen language only, one file of about 1 KiB, so Java, C# and C++ add nothing to it. The adapters still come with every page, because the settings and the code of the start page use them | `pnpm budget`, 15 of 15 passed |

## Creative director

JavaScript changes no movement. The pictures of lessons 4.1 to 8.1 show the code of the chosen language in its own spelling (J1), and the switch keeps its look with three choices.

## Computer science professor

The JavaScript texts make six new statements, and eight statements of the claims now also say what JavaScript does. Each rests on a page that was read on December 26, 2026, ten new entries in the lists of sources (MDN, JSDoc and the TypeScript handbook), or was checked by running Node.js 24 ([claims](../curriculum/claims-and-sources.md)). The Airbnb style guide could not be read here, because the tool to fetch it was not allowed, so no claim rests on it. The claim about the underscore rests on MDN. The [compatibility matrix](../curriculum/language-compatibility.md) says what each language offers, and the review package has three new questions about the stand-ins.

| # | Severity | Finding and evidence | File | Solution | Retest |
| --- | --- | --- | --- | --- | --- |
| J5 | Medium | Since lesson 5.1 was built on December 24, its part about the speed said in Python and TypeScript that `brake` changes the speed through the helper. `brake` sets the speed to 0 itself, and only `accelerate` uses the helper. It showed while the JavaScript text of the same part was written | `content/lessons/inheritance/en.json`, `ar.json` | In every language: `accelerate` adds 10 km/h through the helper, which never goes above the top speed, and `brake` stops | Reading against `vehicles.py`, `vehicles.ts` and `vehicles.js` |
| J6 | Low | The part about `Vehicle` called both fields private and then named the protection only for the speed, although the wheels are private in the same way | Same | It names `_wheels` and `_speed` in Python, and `#wheels` and `#speed` in TypeScript and JavaScript | Reading |
| J7 | Medium | The first JavaScript text for the mix-up of _Overriding_ in lesson 6.1 said that in JavaScript every method can be overridden. A method whose name starts with `#` cannot: a subclass cannot even name the private field of its base (Node.js 24: `SyntaxError: Private field '#speed' must be declared in an enclosing class`), and its own `#step` does not replace that of the base, which kept printing `base` | `content/lessons/polymorphism/en.json`, `ar.json` | Before the commit: every method can be overridden unless its name starts with `#` | Node.js 24 ran both cases |
| J8 | Low | The comment of the JavaScript grammar said that only TypeScript reserves `interface`, and the matrix that JavaScript has no such word as `protected`. Strict mode, in which every module runs, reserves both, and `implements` too, without giving them a meaning: Node.js 24 refuses `export const interface = 1;` with `Unexpected strict mode reserved word`. The lesson texts say only that JavaScript has no interfaces and no `protected`, which is right | `javascript.ts`, `language-compatibility.md` | The comment and the matrix say that strict mode reserves the words and gives them no meaning | Node.js 24 |
| J11 | Low | The sources at the end of a concept list those of every language, so a learner of Python finds two pages of MDN about JavaScript classes at the end of lesson 2.1, and lessons 3.1 to 6.1 have two or three each | All lessons | **Repaired afterwards** as B-66 on `feature/language-sources`: the list shows the sources that the concepts cite in the chosen language, and a learner of Python sees 6 of the 9 sources of lesson 2.1 ([ADR 0025](../decisions/0025-sources-of-the-chosen-language.md)). The claims keep every source | `concepts-ar-dark-phone.png` and `concepts-ar-dark-desktop.png` on both platforms, `lesson.test.tsx` |

## Translation

The 56 texts that JavaScript does not share with TypeScript or Python were translated into Arabic by AI. The [translation review](../curriculum/review-translation-ar.md) has a new item about the Arabic words for the stand-ins: «تعليق» for a contract in a comment, and «الشرطة السفلية» for the underscore. `JavaScript` stays in Latin letters, as Python and TypeScript do. No finding: these texts wait for a bilingual reader with the others.

## Found in earlier lessons

| Item | Found | Plan |
| --- | --- | --- |
| J5, J6 | Two texts about the code of lesson 5.1 were wrong in Python and TypeScript since December 24 | Repaired with this milestone, in a commit of its own |
| J3 | The TypeScript tokenizer left eight words of classes uncolored before JavaScript came | Repaired with this milestone, in a commit of its own |
| J2 | The ways to pay in lesson 6.1 left their segmented control half empty with the largest text on a phone | Repaired with this milestone, in a commit of its own |

## Topic by topic

| Topic | Result |
| --- | --- |
| Architecture | One new decision, the stand-ins of JavaScript ([ADR 0023](../decisions/0023-javascript-stand-ins.md)). Each adapter spells the code of the pictures, and TypeScript and JavaScript share one writer of statements |
| Duplicate logic | The rules exist four times on purpose: in the engine, in Python, in TypeScript and in JavaScript. The parity tests keep them equal, and compare the contracts that JavaScript writes as comments with the TypeScript interfaces |
| Accessibility | Automatic checks pass, also with large text and in both modes. This is not a claim of conformance |
| Academic accuracy | Six new statements and eight extended ones, each with a source that was read or checked with Node.js 24. Three wrong texts repaired, two of them older than JavaScript |
| Speed | Up to 1.4 KiB more for a lesson after the start page, and 0.4 KiB for the start page. B-65 loads the code of the chosen language only |

## What this review cannot say

Whether a learner who chose JavaScript understands that a contract in a comment is a promise that nothing checks, and whether a comment is a fair stand-in for an interface in a first course, which the review package asks an instructor. Whether a beginner tells the underscore, which only asks, from `#`, which the language enforces. Whether the Arabic words for the stand-ins read naturally to a native speaker. These need the reviews by people and the test with students.
