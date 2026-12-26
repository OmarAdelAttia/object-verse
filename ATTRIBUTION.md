# Attribution and licenses

What in ObjectVerse comes from others, and under which conditions.

**Every build contains the file `licenses.txt`** with the complete license text of each library and font in the app. It has to be published together with the app, because the licenses require it. It is made from the packages that are really used, and a package without a license stops the build ([`licenses.ts`](apps/web/licenses.ts)).

## Fonts

| Font | Used for | Rights | License |
| --- | --- | --- | --- |
| IBM Plex Sans | Latin text | Copyright 2019 IBM Corp. | SIL Open Font License 1.1 |
| IBM Plex Sans Arabic | Arabic text | Copyright 2019 IBM Corp. | SIL Open Font License 1.1 |
| JetBrains Mono | Code | Copyright 2020 The JetBrains Mono Project Authors | SIL Open Font License 1.1 |

The files come from [Fontsource](https://fontsource.org) and are used without any change. They are part of the app, so no visitor has to ask a font server.

## Icons

Play, pause, steps, arrows and similar signs, and the small pictures beside the objects of the lessons, such as the card, the bank, the receipt and the radio station of the lesson _Polymorphism_, are from [Lucide](https://lucide.dev), ISC License, Copyright 2026 Lucide Icons and Contributors. Some of them are derived from Feather, MIT License, Copyright 2013-present Cole Bemis.

## Libraries in the app

| Library | Used for | License |
| --- | --- | --- |
| React, React DOM, Scheduler | Interface | MIT |
| React Router | Pages and addresses | MIT |
| Zustand | Shared state | MIT |
| Motion (with `framer-motion`, `motion-dom`, `motion-utils`) | Springs, transitions | MIT |
| i18next, react-i18next, i18next-icu | Texts in several languages | MIT |
| intl-messageformat | Plural forms | BSD-3-Clause |
| FormatJS parsers (`@formatjs/*`) | Reading messages | MIT |

All of them may be used in open and in closed projects, as long as their notices stay with the copy.

## Tools

About 330 more packages help to build and test, counted on December 21, 2026. There were about 430 before the move to ESLint 10, because the old accessibility rules brought many small packages with them. None of them is part of the published app. Most have the MIT License. The others are ISC, Apache-2.0, BSD, MPL-2.0 (axe-core, Lightning CSS), BlueOak-1.0.0, MIT-0, CC0-1.0, CC-BY-4.0 (caniuse-lite) and the license of Python (argparse). This command prints the current list:

```sh
pnpm licenses list --recursive
```

## Made for this project

- The logo, the car, the phones, the workshop and the skyline are drawn as SVG in the source code. No picture was taken from elsewhere. There are no photos, sounds or 3D models.
- The lessons, questions and explanations are written for this project. Their statements rest on sources listed in the [claim table](docs/curriculum/claims-and-sources.md).
- Code, texts, the Arabic translation, drawings and documents of version 0.1 were made with an AI assistant on behalf of the owner. If you hand this project in at a university, check whether that has to be declared.

## Names

Python, TypeScript, JavaScript, Node.js, React, Figma and other product names belong to their owners. They are mentioned to say what is used. ObjectVerse is not connected with them.

## License of ObjectVerse

**None yet.** Without a license, nobody else may copy, change or pass on the project. The owner decides ([requirements](docs/product/requirements.md#decisions-that-only-the-owner-can-make)), and two choices are needed:

| Part | Common choices |
| --- | --- |
| Code | MIT or Apache-2.0 (others may do almost everything), or none (a closed project) |
| Lesson texts and drawings | CC BY 4.0 (others may use them and name the source), CC BY-SA 4.0 (and share changes in the same way), or none |

Nothing in the app prevents one of these choices. Afterwards, add the file `LICENSE` and change this section, the [README](README.md) and the backlog.
