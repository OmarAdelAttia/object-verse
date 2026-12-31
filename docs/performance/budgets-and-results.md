# Performance: budgets and results

Downloads measured on December 25, 2026, with the fifth lesson, _Polymorphism_, then with B-50 and B-35, then with the sixth lesson, _Object relationships_, then with B-52, then with the seventh lesson, _Names and objects_, then with the repair of the arrows and B-57, then with B-58, then with B-63, and on December 26, 2026 with JavaScript as the third programming language, then with B-65, which loads only the code of the chosen language, then with B-66, which shows the sources of that language, then with Java as the fourth programming language, and on December 31, 2026 with C# as the fifth. Lighthouse was measured after the stabilization milestone, movement and memory with version 0.1.0, and each table says so. The bank, the coffee machines, the vehicles, the checkout, the assembly laboratory and the research laboratory move with CSS only and start no frame loop, so the measurements of movement still describe the only loop of the app. The research laboratory measures its arrows once for each step and when its size changes.

**These are laboratory results.** They come from one computer (a Mac with an Apple processor) and a local copy of the production build. Nobody has used a public version yet, so there are no results from real visitors.

## Downloads

Compressed KiB, first visit with an empty cache, counted in Chromium. `pnpm budget` repeats the measurement and fails when a limit is exceeded.

| Budget | Limit | English | Arabic | Stabilization, English | 0.1.0, English |
| --- | --- | --- | --- | --- | --- |
| Start page: scripts | 170 (the brief allows 200) | 164.5 | 165.9 | 158.8 | 194.1 |
| Start page: everything | 1,024 | 259.6 | 347.4 | 253.5 | 288.8 |
| Lesson _Classes and objects_ after the start page: scripts | 150 | 63.8 | 65.3 | 56.9 | 22.5 |
| Lesson _Encapsulation_ after the start page: scripts | 150 | 35.3 | 37.7 | – | – |
| Lesson _Abstraction_ after the start page: scripts | 150 | 34.3 | 36.5 | – | – |
| Lesson _Inheritance_ after the start page: scripts | 150 | 40.9 | 43.6 | – | – |
| Lesson _Polymorphism_ after the start page: scripts | 150 | 41.7 | 44.6 | – | – |
| Lesson _Object relationships_ after the start page: scripts | 150 | 31.9 | 33.6 | – | – |
| Lesson _Names and objects_ after the start page: scripts | 150 | 46.7 | 49.5 | – | – |
| Any lesson after the start page: pictures | 500 | 0 | 0 | 0 | 0 |
| Texts of the interface, all dictionaries of a language | 60 | 11.0 | 13.7 | 4.0 | 4.2 |

- **C# added 0.9 KiB of scripts to the start page,** in English and in Arabic. 0.8 KiB of it is in the file of the icons and settings (`useMotionLevel`, from 5.3 to 6.2 KiB), which brings the adapter of C# with its grammar and its spelling of the code, and 0.1 KiB in the file that the start page shares with every lesson (`RichText`, from 3.4 to 3.5 KiB), which now keeps the name of a language in one piece in Arabic. Each lesson after the start page grew by 1.7 to 6.6 KiB in English and by 1.6 to 7.0 KiB in Arabic. Its classes and programs in C# come only to a learner who chooses C#, in a file of 0.8 to 1.5 KiB. Of the files of the other languages only that of lesson 6.1 in Java changed, by 14 bytes, because its playlist can now grow. What every learner downloads is the rest: the texts, 0.4 to 2.0 KiB in English and 0.5 to 2.4 KiB in Arabic, the sources, 0.7 to 4.2 KiB, the manifests of the code with the names of the files of C# and the names that the page spells for each language, 0.1 to 0.3 KiB, and 0.2 KiB in the file that all lessons share (`createLessonSession`), for the spelling of the names of the code in the sentences ([ADR 0027](../decisions/0027-names-spelled-for-the-language.md)) and the headings within steps that show code. Lesson 8.1 grew most, because 24 of the 77 new sources are its own, and its sources grew from 6.7 to 10.9 KiB. The own files of the lessons changed by −32 to +72 bytes. [B-67](../product/backlog.md#phase-2-core-concepts) is to fetch only the texts and sources of the chosen language. The texts of the interface grew by 0.1 KiB in English and 0.2 KiB in Arabic, for the branches of C# and the names of the code that the dictionaries now take from the adapter.
- **Java added 0.5 KiB of scripts to the start page,** in English and in Arabic, all of it in the file of the icons and settings (`useMotionLevel`, from 4.9 to 5.3 KiB), which brings the adapter of Java with its grammar and its spelling of the code. Each lesson after the start page grew by 1.2 to 4.6 KiB in English and by 1.3 to 5.0 KiB in Arabic. Its classes and programs in Java come only to a learner who chooses Java, in a file of 0.8 to 1.6 KiB, and the files of Python, TypeScript and JavaScript did not change by a byte. What every learner downloads is the rest of Java: its texts, 0.3 to 1.8 KiB in English and 0.4 to 2.2 KiB in Arabic, its sources, 0.5 to 2.5 KiB, and the names of its files in the manifest of the code, 0.1 to 0.2 KiB. Lesson 8.1 grew most, because 54 of the 168 texts that differ between the languages are its own, and its sources grew from 4.2 to 6.7 KiB. The files that all lessons share grew by 0.2 KiB: `createCodeExamples`, which reads the manifests and now holds one file for each class, by 139 bytes, and the lesson page with the code view by 50 bytes. The own files of the lessons grew by 1 to 27 bytes, because their labels and pictures ask the adapter how to write a typed name or the clause of a base class. C#, C++ and every further language of the brief would add as much texts and sources again, so [B-67](../product/backlog.md#phase-2-core-concepts) fetches only those of the chosen language, before phase 7 at the latest. The texts of the interface grew by 0.2 KiB in both languages: the branches of Java in five texts of four lessons, and the label "The compiler refuses it".
- **B-66 added up to 0.1 KiB of scripts to each lesson after the start page,** in English and in Arabic, for the choice of the sources of the chosen language, which the files that all lessons share now hold ([ADR 0025](../decisions/0025-sources-of-the-chosen-language.md)). The start page did not change.
- **B-65 took the code of the other languages off each lesson, and added 0.6 KiB of scripts to the start page,** in English and in Arabic. A lesson now downloads its classes and programs in the chosen language only, one file of 0.7 to 1.5 KiB, and two more small files: its manifest with the loaders of the three languages, about 0.6 KiB, and a stub of 84 bytes that the router imports ([ADR 0024](../decisions/0024-code-of-the-chosen-language.md)). The own files of the lessons got 1.5 to 3.0 KiB smaller, while the list of languages, the note under it and the code that waits for a language came into the files that all lessons share. After the start page, the lessons changed by −0.2 to +0.6 KiB in English and by −0.2 to +0.5 KiB in Arabic. The more code a lesson has, the more it saved: _Names and objects_, whose code in Python is the smallest with 0.7 KiB, grew most, and _Polymorphism_, with 1.4 KiB, shrank most. On the start page, the helper of Vite that preloads files is now a file of its own of 0.86 KiB, because the lessons need it to fetch their code. `index` got 0.28 KiB smaller, and the file of the icons and settings 0.25 KiB. That cost stays the same with every lesson and language to come, and Java, C# and C++ will add nothing to a lesson that does not show them. A first version made a file of every class and program, which made each lesson 1.1 to 2.3 KiB bigger instead.
- **JavaScript added 0.4 KiB of scripts to the start page,** in English and in Arabic, all of it in the file of the icons and settings (`useMotionLevel`, from 4.7 to 5.1 KiB). The registry of the languages, which the settings and the code on the start page use, brings every adapter with its grammar and its spelling of the code. Each lesson after the start page grew by 0.4 to 1.4 KiB in English and by 0.5 to 1.4 KiB in Arabic, because it brings its classes and programs in all three languages and the texts of its variants for JavaScript. The checkout grew most, because its programs are the longest. Java, C# and C++ would each add as much again, so [B-65](../product/backlog.md#phase-2-core-concepts) loads only the code of the chosen language before Java comes. The texts of the interface stayed as they were.
- **B-64 added 0.3 to 0.5 KiB of scripts to each lesson, and 1.0 KiB to lesson 8.1,** 1.2 KiB in Arabic, and nothing to the start page. About 0.2 KiB is the code that keeps the texts of the chosen programming language (`inLanguage` and `inProgrammingLanguage`), in the file that all lessons share. It lives beside the lesson page: in the loader, it took the loader and the helper that preloads files into a second file of the start page, which made the start page 0.3 KiB bigger. The rest is texts, because a text that differs between the languages is now written once for each, and lesson 8.1 has 44 of them. The texts of the interface grew by 0.1 KiB in both languages.
- **The start page grew by 0.3 KiB of scripts with the seventh lesson,** 0.2 KiB in Arabic. Of the 255 compressed bytes, 146 are in `index`, whose router and loaders know one more lesson, 77 are the outline of the lesson in the catalog, and 30 are the texts of the interface, which name seven lessons. At this pace about 30 more lessons fit below our own limit, and the curriculum plans 64 more, so [B-61](../product/backlog.md#phase-2-core-concepts) has to come first.
- **The research laboratory needs 33.2 KiB of scripts after the start page,** 34.9 KiB in Arabic, 57 percent of the workshop. Its own file has 8.6 KiB. The arrows are a small SVG layer of our own that is measured on the page ([ADR 0021](../decisions/0021-arrows-measured-from-the-page.md)), so no library for diagrams or animation was added.
- **The repair of the marks added 49 compressed bytes** to the code that every lesson shares, the file `createCodeExamples`, because every sentence of a lesson now goes through `RichText` (N16 of the [review of lesson 8.1](../reviews/phase-2-names-and-objects-review.md#senior-frontend-engineer)). Through rounding, four lessons show 0.1 KiB more after the start page, and five lessons opened by a link. The start page did not change.
- **The assembly laboratory grew by 0.2 KiB,** 0.3 KiB in Arabic. The icon of a link, which it shares with the documents of lesson 8.1, now comes in a file of its own with 243 bytes, which arrives with whichever of the two lessons comes first. Its own file got 84 bytes smaller.
- **The texts of the interface grew by 1.4 KiB with the seventh lesson,** 1.7 KiB in Arabic. Until now the table showed the sizes after the fifth lesson: the sixth had added 0.9 KiB, 1.1 KiB in Arabic, without being written down here.
- **The repair of the arrows added 0.1 KiB, and B-57 0.2 KiB.** Measuring the layout with `laidOut` took the research laboratory from 34.7 to 34.8 KiB in Arabic, which rounding hides in English. The store of the library and the layout of the stage took the assembly laboratory from 27.6 to 27.8 KiB, and from 29.2 to 29.4 KiB in Arabic. Nothing else changed, the start page included.
- **B-58 made the grammar of TypeScript 18 characters longer.** It comes in a file that the start page shares with the lessons, because the start page shows colored code too. So the Arabic start page rounds from 163.4 to 163.5 KiB of scripts, while the English one stays at 162.1 KiB. Every lesson stayed as it was.
- **B-63 added up to 0.3 KiB to the lessons with a new example of their own.** `createTransferStore` came into the small file that lessons 5.1 and 6.1 share for their beats, 116 compressed bytes more, which lessons 7.1 and 8.1 now load as well, 266 bytes. The page that all lessons share grew by 11 bytes for the round of the transfer step. In the tables that makes 0.2 KiB more for lessons 5.1 to 8.1, 0.1 KiB for the research laboratory in Arabic, and 0.1 KiB for lesson 3.1 in English, where rounding shows the 11 bytes. The start page stayed as it was.
- **B-52 took 2.5 KiB of scripts off the start page,** in English and in Arabic. Each lesson imported its outline, so the bundler made every outline a file of its own, and the start page loaded them all with the catalog: seven files with 3.7 KiB. The sessions now take their outline from the catalog (`outlineOf`), which brings the modules and all outlines in one file of 1.2 KiB, and a second file of 48 bytes hands it to the router, which loads it when a page needs it. Another outline adds 63 to 83 bytes to that file, where a file of its own cost about 0.5 KiB. Each lesson that is opened by a link got about 2.5 KiB smaller as well, and the lessons after the start page changed by at most 0.1 KiB.
- **The start page grew by 1.0 KiB of scripts with the sixth lesson,** 1.0 KiB in Arabic too. It loaded the outline of one more lesson, the router and the loader know one more, and the interface names six lessons. At that pace about five more lessons would have fit below our own limit, which is why B-52 came next.
- **The assembly laboratory is still the smallest lesson,** with 28.0 KiB of script after the start page. Its pictures are lists and icons with CSS.
- **B-35 added 0.2 KiB of scripts to the start page,** 0.3 KiB in Arabic. The highlighted `Statement` now breaks with the rule of `BreakableCode`, and both come in a file that the start page shares with the lessons (3.3 KiB instead of 3.1).
- **B-50 changed the lessons by at most 0.1 KiB** and the start page not at all. Code on buttons now comes with the shared component `InlineCode`, and the ticket tree of _Inheritance_ has 0.1 KiB more styles for narrow trees.
- **The start page grew by 0.9 KiB of scripts with the fifth lesson,** 0.8 KiB in Arabic, compared with `develop` measured the same day. It loaded the outline of one more lesson (0.5 KiB), the router, the loader of lesson contents and the translations know one more lesson, and inline code in lesson texts offers line breaks now (`BreakableCode`, which the start page uses through `RichText`). A first version cost 0.6 KiB more: the media player imported `flushSync` from React DOM, so the bundler moved that module out of `index` into a file of its own that every page loaded. An effect does the same work now (P12 of the [review](../reviews/phase-2-polymorphism-review.md)).
- **Before that, it grew by 0.4 KiB of scripts with the state table for phones,** 0.5 KiB in Arabic. The table now measures whether its columns fit and otherwise shows each object in a table of its own ([ADR 0020](../decisions/0020-state-table-layout.md)). It sits in a file that the start page shares with every lesson (`UnchangedTag`), so each lesson that is opened by a link grew by the same amount.
- **With the fourth lesson it grew by 0.8 KiB,** and by 3.4 KiB in all since the stabilization milestone, because it lists four open lessons and the interface has new texts. It loaded the outline of every open lesson, about 0.5 KiB each, and the router, the loader of lesson contents and the translations know one more lesson (0.2 KiB). Since the stabilization milestone it moves its car with a small spring of our own instead of the animation library ([ADR 0015](../decisions/0015-animation.md)), which saved 35 KiB.
- **Room:** 35.5 KiB to the limit of the brief, 5.5 KiB to our own, and 4.1 KiB in Arabic. We set our own limit lower so that the build fails long before the brief is broken. The difference is reserved for features that we do not know yet. Whoever needs it writes the reason here.
- **The bank and the coffee machines each cost a little more than half as much as the workshop, 55 and 54 percent, the vehicles 64 percent, the checkout 65, the assembly laboratory 50 and the research laboratory 73.** Their pictures move with CSS, so they need no animation library. The vehicles and the checkout have two pictures each, the family and the tickets, the checkout and the media player, so their own files are the largest of the six (8.4 and 8.0 KiB). All seven lessons share the lesson page and the code view, which arrive with whichever lesson comes first.
- **Every lesson grew by up to 0.2 KiB with the fifth.** The lesson page that they share shows quiz questions as rich text and breaks long code (0.1 KiB). The beats of the vehicles now come in a small file that they share with the checkout, which arrives with whichever of the two comes first, so the vehicles grew by 0.2 KiB.
- **The coffee machines grew by 0.3 KiB.** The number format that they share with the vehicles now comes in a file of its own (0.3 KiB), which arrives with whichever of the two lessons comes first. Three icons that the bank shares with the coffee machines came in a file of their own in the same way with the third lesson.
- **No pictures:** Cars, blueprint, cash machine, coffee machines, light switch, vehicles, tickets, checkout, media player, house, team, library, labels, jars, boards, documents and city are drawings and icons inside the scripts and styles. They cost almost nothing and stay sharp on every screen.
- **Arabic is larger** because its font comes in two files in addition to the Latin one.
- **A lesson that is opened by a link** loads everything it needs at once. With C#, _Classes and objects_: 284.7 KiB in English and 374.0 KiB in Arabic (stabilization: 270.1 and 358.8). _Encapsulation_: 287.4 KiB in English and 377.6 KiB in Arabic. _Abstraction_: 286.2 KiB in English and 376.2 KiB in Arabic. _Inheritance_: 254.4 KiB in English and 344.9 KiB in Arabic. _Polymorphism_: 293.8 KiB in English and 384.6 KiB in Arabic. _Object relationships_: 281.8 KiB in English and 371.4 KiB in Arabic. _Names and objects_: 297.2 KiB in English and 387.9 KiB in Arabic. C# added 2.5 to 7.5 KiB to each in English and 2.5 to 7.9 KiB in Arabic: the 0.9 KiB of the start page, and the change of the lesson itself. With Java they had needed 280.9 and 370.1, 284.6 and 374.6, 283.6 and 373.5, 250.5 and 340.7, 289.4 and 379.6, 279.3 and 368.9, and 289.7 and 380.0 KiB. Java added 1.7 to 5.0 KiB to each in English and 1.8 to 5.5 KiB in Arabic: the 0.5 KiB of the start page, and the change of the lesson itself. With B-66 they had needed 278.6 and 367.7, 282.7 and 372.5, 281.5 and 371.3, 247.4 and 337.4, 287.1 and 377.0, 277.6 and 367.1, and 284.7 and 374.5 KiB. B-66 added 0.1 KiB to each. With B-65 they had needed 278.5 and 367.6, 282.6 and 372.4, 281.4 and 371.2, 247.3 and 337.3, 287.0 and 376.9, 277.5 and 367.0, and 284.6 and 374.4 KiB. B-65 added 0.1 to 0.8 KiB to each: the 0.6 KiB of the start page, and the change of the lesson itself. With JavaScript they had needed 277.9 and 367.0, 282.2 and 372.0, 281.3 and 371.1, 247.1 and 337.0, 286.9 and 376.8, 277.2 and 366.7, and 283.8 and 373.6 KiB. Since the seventh lesson and the repair of the marks, when they were last measured this way, they grew by 1.4 to 2.5 KiB in English and by 1.4 to 2.7 KiB in Arabic: B-57, B-58, B-63 and B-64 together, and JavaScript, which added 0.4 KiB to the start page and 0.4 to 1.4 KiB to each lesson. Before that, with the seventh lesson and the repair, _Classes and objects_ needed 276.5 KiB in English and 365.6 KiB in Arabic, and _Names and objects_ 281.3 and 370.9. With the seventh lesson and the repair the first five grew by 0.2 to 0.3 KiB, as the start page did, and _Object relationships_ by 0.6 KiB with the file of the icon. Each got about 2.5 KiB smaller with B-52, as the start page did, after the first five had grown by about 1.4 KiB with B-35 and the sixth lesson. Each of the first four grew by about 1 KiB with the fifth lesson, measured the same way on `develop` the same day. The bank shows its amounts in the code font from the first step, the coffee machines show the two statements that create them, the checkout the four, the assembly laboratory the three players who exist before the team, and the research laboratory its two names that lead to nothing, so the 39.5 KiB of that font arrive at once. The workshop and the vehicles need it only later.
- **The texts of the interface** are counted by `pnpm i18n:report`, which includes the dictionary of every lesson.

### What the scripts contain

`pnpm bundle:report` prints the current table. The first three files are loaded with every page:

| File | KiB | Contents |
| --- | --- | --- |
| `index` | 81.3 | React DOM (83%), parser for messages with plural forms (6%), the app frame |
| `usePageMeta` | 53.9 | Router (63%), translation library (26%) |
| `useMotionLevel` | 6.2 | Icons, rules of the simulation, settings, and the adapters of the five programming languages |
| `ClassesAndObjectsLesson` | 38.5 | Only with the car lesson. Animation library (90%) |
| `EncapsulationLesson` | 6.7 | Only with the bank. Its pictures and the meter |
| `AbstractionLesson` | 5.0 | Only with the coffee machines. Their pictures and the light switch |
| `InheritanceLesson` | 8.4 | Only with the vehicles. Their pictures and the tickets |
| `PolymorphismLesson` | 8.0 | Only with the checkout. Its pictures and the media player |
| `ObjectRelationshipsLesson` | 5.5 | Only with the house and the team. Their pictures and the library |
| `NamesAndObjectsLesson` | 7.4 | Only with the research laboratory. Its boards and jars and the documents |
| `createLessonSession` | 10.0 | The lesson page and the code view, which all lessons share. The bundler names a shared file after one of its parts |
| `python`, `typescript`, `javascript`, `java`, `csharp` | 0.7 to 1.6 | The classes and programs of one lesson in one language, only for the language that the learner chose |
| `CarReadout` | 7.9 | Cars and their rules, which the start page and the car lesson share |
| `RichText` | 3.5 | The state table, the code view, the timeline, the list of choices and code in sentences, which the start page and every lesson share |

**Where we could save next,** estimated from the report: messages that are read during the build, so that the browser does not need the parser (about 5 KiB). It is not needed while the room above is large enough.

## Lighthouse

Version 13.9.0 with its standard settings. Phone means a slowed processor (4 times) and a simulated slow mobile network. Measured after the stabilization milestone, with the same commands as for 0.1.0.

**Not measured for the bank, the coffee machines, the vehicles, the checkout, the assembly laboratory and the research laboratory, nor with JavaScript, B-65, B-66, Java or C#.** On December 21, 2026, pnpm refused to install Lighthouse 13.9.0, because one of its dependencies, `chromium-bidi` 157.0.8090-0, showed a trust downgrade that pnpm rates as a possible takeover of the package. The setting `trustPolicy: no-downgrade` of this project asks for exactly that ([ADR 0018](../decisions/0018-versions-and-supply-chain.md)), and we did not override it. The package is not part of the app. With the coffee machines on December 22, we did not try again and changed nothing about the setting. Later that day, at the start of the lesson _Inheritance_, Lighthouse 13.9.1, then the newest version, was tried in an empty folder with the same two rules and without install scripts. pnpm refused it for the same `chromium-bidi` 157.0.8090-0.

On December 24, after the vehicles reached `main`, the check was repeated in the same way:

- Lighthouse 13.9.1 is still the newest version. pnpm refused it again for `chromium-bidi` 157.0.8090-0, which comes through `puppeteer-core` 26.3.0.
- An older version 13 does not help. Every version 13 asks for `puppeteer-core` 26, and all four of its releases, 26.0.0 to 26.3.0, pin exactly this `chromium-bidi`.
- `chromium-bidi` itself has newer versions, the newest 162.0.8237-0 from the same day. Forcing one of them under `puppeteer-core`, which pins its version exactly, would make a combination that the makers of `puppeteer-core` have not released, so we did not do it.
- Lighthouse 12.8.2, the last version 12, passes both rules. But `pnpm audit` finds 15 known vulnerabilities in it, four of them high, and one deprecated package. A different major version can also score differently, so its numbers would not be directly comparable with those of 13.9.0 below. It was not used either.

On December 25, at the start of the lesson _Polymorphism_, pnpm refused Lighthouse 13.9.1 again for the same `chromium-bidi` 157.0.8090-0. When the lesson was recorded the same day, Lighthouse 13.9.1 and `puppeteer-core` 26.3.0 were still the newest versions, and `puppeteer-core` still pinned that `chromium-bidi`. When the lesson reached `main` and B-50 started, still on December 25, nothing had changed, although `chromium-bidi` itself had reached 161.0.8219-17. When lesson 7.1 had reached `main` and B-52 started, still on December 25, nothing had changed either, and the newest `chromium-bidi` was 162.0.8238-0. Nothing was overridden. When lesson 8.1 was recorded, still on December 25, the check was repeated in a new empty folder with the same two rules and without install scripts. Lighthouse 13.9.1 and `puppeteer-core` 26.3.0 were still the newest versions, `puppeteer-core` still pinned `chromium-bidi` 157.0.8090-0, and pnpm refused it again. The newest `chromium-bidi` was still 162.0.8238-0. Nothing was overridden. When B-57 was recorded the same evening, the same check gave the same result, and the newest `chromium-bidi` was 162.0.8239-0. Nothing was overridden. When B-64 was recorded, late on December 25, the registry listed the same versions: Lighthouse 13.9.1, and `puppeteer-core` 26.3.0 with `chromium-bidi` 157.0.8090-0, the newest `chromium-bidi` being 162.0.8239-0. Because nothing had changed, the installation was not tried again. Nothing was overridden. When JavaScript was recorded, on December 26, 2026, the registry listed Lighthouse 13.9.1 as the newest version, with a build of December 24 as `next`. It needs `puppeteer-core` 26.2.0 or newer, the newest is still 26.3.0, and all four releases of version 26 pin `chromium-bidi` 157.0.8090-0, while the newest `chromium-bidi` is 162.0.8239-0. Because nothing had changed, the installation was not tried again. Nothing was overridden. When B-65 was recorded, still on December 26, the registry listed the same: Lighthouse 13.9.1, its `next` build of December 24, which also needs `puppeteer-core` 26.2.0 or newer, and `puppeteer-core` 26.3.0 with `chromium-bidi` 157.0.8090-0. Only `chromium-bidi` itself had moved on, to 162.0.8240-0. The installation was not tried again, and nothing was overridden. When B-66 was recorded, still on December 26, the registry listed the same versions again: Lighthouse 13.9.1 with its `next` build of December 24, `puppeteer-core` 26.3.0 with `chromium-bidi` 157.0.8090-0, and the newest `chromium-bidi` 162.0.8240-0. The installation was not tried again, and nothing was overridden. When Java was recorded, still on December 26, nothing had changed: Lighthouse 13.9.1 and its `next` build 13.9.1-dev.20261224 both need `puppeteer-core` 26.2.0 or newer, the newest `puppeteer-core` is 26.3.0 and pins `chromium-bidi` 157.0.8090-0, and the newest `chromium-bidi` is 162.0.8240-0. The installation was not tried again, and nothing was overridden. When C# was recorded, on December 31, 2026, the registry still listed Lighthouse 13.9.1 as the newest version, and its `next` build was 13.9.1-dev.20261230. Both need `puppeteer-core` 26.2.0 or newer, the newest `puppeteer-core` is still 26.3.0, and all four releases of version 26 still pin `chromium-bidi` 157.0.8090-0, while the newest `chromium-bidi` is 162.0.8250-0 of the same day. Because nothing had changed, the installation was not tried again. Nothing was overridden.

Measure again when a `puppeteer-core` with a newer `chromium-bidi`, or a Lighthouse that no longer needs version 157.0.8090-0, is available, and try at the start of each milestone.

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Target** | 95 | 100 | 95 | 95 | 2.5 s | – | 0.1 |
| Start, English, phone (3 runs) | 100, 100, 100 | 100 | 100 | 100 | 0.9 s | 0 ms | 0 |
| Start, Arabic, phone (3 runs) | 100, 100, 100 | 100 | 100 | 100 | 0.9 s | 0 to 50 ms | 0.024 |
| Start, English, desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 ms | 0 |
| Lesson _Classes and objects_, English, phone | 100 | 100 | 100 | 100 | 0.9 s | 0 ms | 0 |
| Lesson _Classes and objects_, Arabic, phone | 100 | 100 | 100 | 100 | 0.9 s | 0 ms | 0.001 |
| Lesson _Classes and objects_, English, desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 ms | 0 |
| Roadmap, English, phone | 100 | 100 | 100 | 100 | 0.9 s | 0 ms | 0 |

- **The same scores as 0.1.0.** They were already at their maximum, so the smaller start page cannot show there. It shows in the downloads above.
- **LCP** is the time until the largest element is visible, **TBT** the time in which the page cannot react while it loads, **CLS** how much the layout jumps.
- The small jump in Arabic happens when the font arrives and the introduction gets another height.
- 100 for accessibility means that the automatic checks found nothing. It is [not a proof](../accessibility/strategy.md).
- Lighthouse also has a category for AI agents, which is not part of our targets. It shows 50, because the site offers no `llms.txt` and no description for agents.
- An earlier version reached 90, 100 and 100 in three runs. The first run included the cold start of the browser. This is why we never rely on a single run.

## Movement

Measured with version 0.1.0. Target: 60 frames per second. Measured in Chromium while two and four cars drive at full speed, at 1440 pixels and in a phone window with three times the pixel density.

| Measure | Result |
| --- | --- |
| Frames per second | 60.0 |
| Time between frames | 16.8 ms in 95% of all cases and also at worst |
| Work for one frame | 3.4 to 4.0 ms of 16.7 ms |
| With a processor slowed 4 and 6 times | Still 60.0 |
| Frames requested while nothing moves, or after _Pause movement_ | 0. `pnpm budget` checks this |

The slowdown affects scripts and layout, but not the part of the browser that draws. A weak phone can therefore be slower than these numbers suggest.

## Memory

Measured with version 0.1.0. A script worked in the lesson and measured after each clean-up of the browser. One round is eight actions: build two cars, start, accelerate twice, brake twice, clear.

| After                            | Memory of the scripts | Elements in the page |
| -------------------------------- | --------------------- | -------------------- |
| 1 round                          | 5.4 MiB               | 567                  |
| 101 rounds                       | 6.9 MiB               | 567                  |
| 201 rounds                       | 6.9 MiB               | 567                  |
| and 279 changes of the page      | 8.0 MiB               | 605                  |
| and 549 changes of the page      | 8.2 MiB               | 605                  |
| and one recording with 500 steps | 9.1 MiB               | 1,057                |

Elements and event listeners do not pile up, so nothing is left behind when a car or a page disappears. In the recording with 500 steps, going back one step took 5.6 ms.

## What we do for speed

| Measure | Where |
| --- | --- |
| Every page, language and lesson is a separate file that is loaded when needed | [`router.tsx`](../../apps/web/src/app/router.tsx), [`content.ts`](../../apps/web/src/services/content.ts), [`i18n.ts`](../../apps/web/src/i18n/i18n.ts) |
| The start page moves its car with a spring of our own. The animation library comes only with the lesson _Classes and objects_, and only the parts we use. The bank, the coffee machines, the vehicles, the checkout and the assembly laboratory move with CSS keyframes ([ADR 0015](../decisions/0015-animation.md)) | [`spring.ts`](../../apps/web/src/features/visualizer/spring.ts), [`MotionProvider.tsx`](../../apps/web/src/features/visualizer/MotionProvider.tsx), [`CashMachine.module.scss`](../../apps/web/src/features/lessons/encapsulation/CashMachine.module.scss), [`CoffeeMachine.module.scss`](../../apps/web/src/features/lessons/abstraction/CoffeeMachine.module.scss), [`VehicleStage.module.scss`](../../apps/web/src/features/lessons/inheritance/VehicleStage.module.scss), [`CheckoutStage.module.scss`](../../apps/web/src/features/lessons/polymorphism/CheckoutStage.module.scss), [`AssemblyStage.module.scss`](../../apps/web/src/features/lessons/object-relationships/AssemblyStage.module.scss) |
| Wheels and road move without rendering React again. The loop ends when the last car stops | [`useDrive.ts`](../../apps/web/src/features/cars/useDrive.ts) |
| Movement uses transformations and transparency, which do not change the layout | [Storyboards](../animations/storyboards.md) |
| Fonts come from our own address, only with the needed characters, and text is visible before they arrive | [Design system](../design/design-system.md#tokens) |
| Drawings instead of photos | [`cars`](../../apps/web/src/features/cars), [`encapsulation`](../../apps/web/src/features/lessons/encapsulation), [`abstraction`](../../apps/web/src/features/lessons/abstraction), [`inheritance`](../../apps/web/src/features/lessons/inheritance), [`polymorphism`](../../apps/web/src/features/lessons/polymorphism), [`object-relationships`](../../apps/web/src/features/lessons/object-relationships) |
| Files with a hash in their name are kept for a year, `index.html` is checked each time | [`responseHeaders.ts`](../../apps/web/responseHeaders.ts), [hosting](../deployment/hosting.md) |
| The theme is set before the first paint. On slow connections a logo appears after 0.4 seconds, and every click gets an answer | [`index.html`](../../apps/web/index.html), [`Late.tsx`](../../apps/web/src/components/Late.tsx) |

**Not needed yet:** Web Workers, freeing graphics memory, lower graphics quality on weak devices, pausing hidden scenes. They come with the code editor and the 3D city.

## Not measured

| Question | Why not | When |
| --- | --- | --- |
| Reaction to input (INP, target 200 ms) | It is defined for real visits. The laboratory value closest to it is TBT | With visitors who agree to a measurement, phase 9 |
| A cheap Android phone | No device was available | Before the public launch, with the [touch checklist](../accessibility/manual-checklists.md#9-touch-devices) |
| A real mobile network | The site is not online | After the first launch |
| Lighthouse for the lessons _Encapsulation_, _Abstraction_, _Inheritance_ and _Polymorphism_ | pnpm refused Lighthouse 13.9.0 and 13.9.1 because of a trust downgrade of one of their dependencies, last checked on December 25, 2026 ([Lighthouse](#lighthouse)) | When a version without the warning is available |
| Frames and memory in the bank, the coffee machines and the vehicles | Their pictures move with CSS keyframes. No code of these lessons asks for animation frames or starts a timer, and each request ends after 1.85 seconds at the latest ([storyboard 7](../animations/storyboards.md#7-the-cash-machine-checks-a-request), [storyboard 10](../animations/storyboards.md#10-the-same-button-two-insides), [storyboard 14](../animations/storyboards.md#14-a-call-climbs-from-car-to-vehicle)) | With the next lesson that has a frame loop |

## Budgets for later parts

| Part | Limit | Frames per second |
| --- | --- | --- |
| Code editor | 2 MiB including its first worker, only on its own page | – |
| Object City | 5 MiB for the first scene, more districts as needed | 60 on a desktop, 30 on a phone |
| Each new lesson | 150 KiB of scripts and 500 KiB of pictures in addition | 60 |

A budget may change if there is a reason. The reason is then written here, next to the old and the new value.

## How to measure again

```sh
pnpm budget            # downloads and idle frames
pnpm bundle:report     # contents of the script files
pnpm build && pnpm preview
pnpm dlx lighthouse http://localhost:4173/en --view   # pnpm may refuse it, see Lighthouse above
```

Run Lighthouse at least three times, close other programs, and write down version, date and device.
