# 0016: One lesson page for every lesson, and a folder for each lesson

Accepted, 2026-12-20

## Context

Version 0.1 had one lesson, and its page, session and texts were written for cars. The second lesson, about encapsulation, has the same kinds of steps but another simulation. A copy of the page would double every later repair. A general framework for any kind of lesson would be guesswork with two examples.

## Decision

What is the same in every lesson is written once. What differs is in the folder of the lesson.

| Written once | In `features/lessons/<id>/` and its content |
| --- | --- |
| The page, the rail of steps, the steps, the workbench, the timeline, the code panel (`features/learning`) | The stage, the controls, the state of the objects, the picture of the transfer task |
| The session: progress, saving, other tabs, prediction, quiz ([`createLessonSession`](../../apps/web/src/stores/createLessonSession.ts)) | The simulation: engine, which steps fulfil which tasks, the example run, the prediction |
| The addresses `/learn`, `/learn/<id>` and `/learn/<id>/<step>`, made for every folder | The texts, sources and programs in `content/…/<id>`, the words of its pictures in `locales/<language>/<id>.json` |

- The name of the folder is the id of the lesson in every place, so nothing has to be registered.
- Each lesson is a chunk of its own, with its simulation, its programs and its words. Its outline is not part of it: since December 25, 2026 (B-52) the session takes it from the catalog, which brings the outlines of all lessons in one file that the start page and every lesson need anyway. ESLint refuses an import of `outline.json` in a lesson.
- ESLint forbids imports from one lesson into another, and from the shared parts into a lesson.

## Alternatives

- **A copy for each lesson.** Fast for the second lesson, expensive from the third on.
- **Lessons described completely in JSON,** with one general simulation. Every simulation has rules of its own, and code is the clearest way to write rules.
- **Plugins that register at runtime.** The folder convention with `import.meta.glob` does the same, and there is no registration that can be forgotten.

## Consequences

- Pages, addresses, the roadmap, progress and the tests over all lessons pick up a new folder by themselves. What a new lesson needs is listed in the [lesson format](../curriculum/lesson-format.md#adding-a-lesson).
- The kinds of steps are fixed: workbench, predict, concepts, code, replay, transfer and quiz. A new kind changes the shared page.
- Two lessons are still few. Whatever turns out to differ in the third one moves into the folders then. The third lesson, _Abstraction_, changed only the styles of the shared page on December 22, 2026, so that long words fit with large text. Its choice of the view lives in its own folder, and a call of a method that does not exist became one field of the shared statements ([what it taught](../curriculum/lesson-format.md#what-the-third-lesson-taught)). The fourth lesson, _Inheritance_, changed two shared parts on the same day: a cell of the state table can say that an object has no such field, and the answers of a quiz show code as code ([what it taught](../curriculum/lesson-format.md#what-the-fourth-lesson-taught)). The fifth lesson, _Polymorphism_, changed three on December 25, 2026: a prediction can complete the workbench with `prepare` instead of starting it again, the statements know a call of a function, and the questions of a quiz are rich text like their answers. Its beats moved, with those of the fourth lesson, into the shared visualizer, because two lessons use them ([what it taught](../curriculum/lesson-format.md#what-the-fifth-lesson-taught)).
