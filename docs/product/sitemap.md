# Sitemap

Every address starts with the language, for example `/en` or `/ar`. An address without a language opens in the language used last, or in the language of the browser.

## Version 0.5

```mermaid
flowchart TD
  root["/"] -->|"saved or browser language"| start
  start["/:locale<br>Start page"]
  roadmap["/:locale/roadmap<br>Roadmap"]
  learn["/:locale/learn<br>the lesson that was open last"]
  cars["/:locale/learn/classes-and-objects/:step<br>blueprint · build · predict · experiment · concepts<br>code · replay · transfer · quiz"]
  bank["/:locale/learn/encapsulation/:step<br>machines · write · predict · experiment · concepts<br>code · replay · transfer · quiz"]
  coffee["/:locale/learn/abstraction/:step<br>machines · inside · predict · experiment · concepts<br>code · replay · transfer · quiz"]
  vehicles["/:locale/learn/inheritance/:step<br>family · shared · predict · experiment · concepts<br>code · replay · transfer · quiz"]
  payments["/:locale/learn/polymorphism/:step<br>checkout · refusal · predict · experiment · concepts<br>code · replay · transfer · quiz"]
  settings["Display settings<br>dialog on every page"]
  other["Any other address"] --> error["Page not found"]
  start -->|"header: Learn"| learn
  start --> roadmap
  start -->|"list of modules"| cars
  start -->|"list of modules"| bank
  start -->|"list of modules"| coffee
  start -->|"list of modules"| vehicles
  start -->|"list of modules"| payments
  roadmap --> cars
  roadmap --> bank
  roadmap --> coffee
  roadmap --> vehicles
  roadmap --> payments
  learn -->|"opens the last step"| cars
  learn -->|"opens the last step"| bank
  learn -->|"opens the last step"| coffee
  learn -->|"opens the last step"| vehicles
  learn -->|"opens the last step"| payments
  cars <-->|"next and previous lesson"| bank
  bank <-->|"next and previous lesson"| coffee
  coffee <-->|"next and previous lesson"| vehicles
  vehicles <-->|"next and previous lesson"| payments
  start -.-> settings
  cars -.-> settings
  bank -.-> settings
  coffee -.-> settings
  vehicles -.-> settings
  payments -.-> settings
```

| Page | Address | Purpose |
| --- | --- | --- |
| Start page | `/:locale` | Lets visitors try the main idea at once, and leads to every open lesson |
| Roadmap | `/:locale/roadmap` | Shows all 19 modules and says honestly which ones are open |
| Last lesson | `/:locale/learn` | The header link "Learn". Opens the lesson that was open last, or the first one for a new visitor |
| Lesson | `/:locale/learn/<lesson>/:step` | Nine steps, each with an address of its own. `/:locale/learn/<lesson>` opens the step where the learner stopped. The last step links to the next lesson, the first step to the previous one |
| Page not found | anything else | Keeps the navigation and says what may have happened |

Open lessons: `classes-and-objects` (module 2), `encapsulation` (module 3), `abstraction` (module 4), `inheritance` (module 5), `polymorphism` (module 6), `object-relationships` (module 7) and `names-and-objects` (module 8). Version 0.1 had only the first of them, version 0.2 the first two, version 0.3 the first three, version 0.4 the first four, version 0.5 the first five and version 0.6 the first six.

A planned language such as `/fr/roadmap` leads to the same page in English with a notice. An unknown step shows "page not found" and no empty lesson.

The navigation contains only pages that exist. Planned modules appear in the roadmap without a link.

## Planned pages

| Phase | Pages |
| --- | --- |
| 2 | More lessons, technical glossary, academic references, quiz center, accessibility statement, about the project, privacy information |
| 3 | Code playground, language comparison, animation laboratory, interactive UML editor, practice challenges, memory visualizer as a page of its own |
| 4 | SOLID laboratory, design patterns gallery |
| 5 | Object City, always with the roadmap as an equal way to navigate |
| 6 | Authentication, personal dashboard, bookmarks, personal notes, achievements, settings page |
| 7 | Interview preparation, mock exams, real-world projects, architecture explorer |
| 8 | Offline pages |

Global search, a command palette and breadcrumbs come in phase 2, when there are enough pages to search.

## Rules for addresses

- An address names content and never a state of the interface. Theme, mode and programming language are preferences and stay out of it.
- Addresses use English words in every language. They stay the same when a title is translated.
- The steps of a lesson are part of the address, so the back button and shared links work.
- A published address is never reused for something else.
