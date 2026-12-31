# Roadmap

Ten phases lead from one lesson to a complete learning platform. Each one ends with a version that runs, can be shown alone, and is worth using even if the next phase never comes.

**State on December 25, 2026:** Phases 0 and 1 are built, and so is the stabilization milestone that followed them. Phase 2 has begun: its lessons _Encapsulation_, _Abstraction_, _Inheritance_, _Polymorphism_, _Object relationships_ and _Names and objects_ are built, the first lesson of each of the modules 3 to 8. Reviews by people are pending for all seven lessons.

The phases come from chapter 37 of the [brief](PROJECT_SPEC.md). The next tasks in detail are in the [backlog](docs/product/backlog.md), and the current state is in [PROGRESS.md](PROGRESS.md).

| Phase | A visitor can then | State |
| --- | --- | --- |
| 0 Discovery and architecture | – (documents and designs) | Done |
| 1 First lesson | build two cars, change one and explain why the other stays the same | Built, human reviews pending |
| 2 Core concepts | learn the four pillars of OOP, relationships and memory by experiment | **In progress:** encapsulation, abstraction, inheritance, polymorphism, object relationships and memory built, one lesson each, human reviews pending |
| 3 Programming laboratory | write code, compare languages and travel through recorded programs | Planned |
| 4 SOLID and design patterns | watch bad designs being repaired, and compare all 23 patterns | Planned |
| 5 Object City | explore a city in 3D where every building teaches an idea | Planned |
| 6 Accounts | continue on another device, and keep bookmarks and notes | Planned |
| 7 Advanced learning | prepare for exams and interviews, and build whole projects | Planned |
| 8 Advanced tools and AI | ask a tutor, turn UML into code, and learn offline | Planned |
| 9 Ready for production | rely on it | Planned |

## What depends on what

```mermaid
flowchart LR
  P1["1 First lesson"] --> P2["2 Core concepts"]
  P2 --> P3["3 Programming laboratory"]
  P3 --> P4["4 SOLID, patterns"]
  P2 --> P5["5 Object City"]
  P2 --> P6["6 Accounts"]
  P4 --> P7["7 Advanced learning"]
  P6 --> P8["8 Tools and AI"]
  P3 --> P8
  P5 --> P9["9 Ready for production"]
  P7 --> P9
  P8 --> P9
```

Phases 3, 5 and 6 only need phase 2. If accounts become more important than the laboratory, phase 6 can come first.

---

## Phase 0: Discovery and architecture – done

Requirements, curriculum, personas, journeys, sitemap, architecture, decisions, design, storyboards, content format, data models, budgets, strategies for testing and accessibility, research plan, backlog and Definition of Done. The [index of documents](docs/README.md#what-the-brief-asks-for) says where each one is.

## Phase 1: First lesson – built

_Classes and objects_ in English and Arabic, with the car workshop, time travel, code in two languages and a quiz. The [report](docs/reviews/phase-1-report.md) lists features, results and limits.

**Still open:** reviews by an instructor, a bilingual reader, an accessibility tester and a developer, and the first round with students. Nothing in the code waits for them, but the texts stay drafts until then.

## Phase 2: Core concepts – in progress

- **Modules 1 to 8:** programming foundations, the rest of classes and objects, encapsulation, abstraction, inheritance, polymorphism, object relationships, memory
- **Six experiments:** bank machine, coffee machine, vehicle family, checkout, assembly laboratory, memory visualizer
- **Languages of the code:** JavaScript and Java, offered since December 26, 2026, and C#, offered since December 31, 2026, then C++, each example compiled or run in CI
- **Languages of the texts:** French, German, Spanish, Japanese, Simplified and Traditional Chinese, and a choice of terminology
- **Practice:** exercises, flashcards, questions before and after a lesson, "Explain more simply"
- **Appearance:** nine more themes and more reading options
- **Pages:** glossary, references, quiz center, search, accessibility statement, privacy, about the project

**First:** the items [before phase 2](docs/product/backlog.md#before-phase-2). The [stabilization milestone](docs/reviews/stabilization-report.md) did the technical ones, among them a lesson format that fits more than one lesson (B-01) and room in the script budget (B-02). The reviews by people, the repository and the license wait for the owner.

**Biggest risk:** Starting everything at once. We recommend three steps, each with a version of its own:

1. Encapsulation with the bank machine, complete, as the second lesson. It shows what lessons have in common. **Built on December 21, 2026** ([report](docs/reviews/phase-2-encapsulation-report.md)), human reviews pending.
2. The other modules, one after the other. Abstraction with the coffee machines came first, as lesson 4.1. **Built on December 22, 2026** ([report](docs/reviews/phase-2-abstraction-report.md)), human reviews pending. The owner set the order of the next ones on the same day: inheritance, polymorphism, object relationships, memory. Inheritance with the vehicle family is lesson 5.1. **Built on December 22, 2026** ([report](docs/reviews/phase-2-inheritance-report.md)), human reviews pending. Polymorphism with the checkout is lesson 6.1. **Built on December 24 and 25, 2026** ([report](docs/reviews/phase-2-polymorphism-report.md)), human reviews pending. Object relationships with the assembly laboratory is lesson 7.1. **Built on December 25, 2026** ([report](docs/reviews/phase-2-object-relationships-report.md)), human reviews pending. Memory with the memory visualizer is lesson 8.1, _Names and objects_. **Built on December 25, 2026** ([report](docs/reviews/phase-2-names-and-objects-report.md)), human reviews pending. With it, each module in the order of the owner has its first lesson. Next come the defects that it found in earlier lessons (B-57 to B-59), and then the rest of phase 2 in the order of the [backlog](docs/product/backlog.md#phase-2-core-concepts), starting with the other languages of the code (B-17). JavaScript is the first of them, **offered since December 26, 2026** ([ADR 0023](docs/decisions/0023-javascript-stand-ins.md)), human reviews pending. Before Java comes the list of languages that loads only the code of the chosen one ([ADR 0022](docs/decisions/0022-programming-languages.md)).
3. Translations, themes and pages, when the texts no longer change.

**Finished when** every open lesson meets the [Definition of Done](docs/product/definition-of-done.md), and a compatibility matrix says for each programming language what is verified and what is not.

## Phase 3: Programming laboratory

- Code editor, loaded only on its own page
- Languages side by side
- Time travel through recorded programs, with call stack, variables and output
- Class diagrams next to the code, and an editor for diagrams that also works with the keyboard
- Exercises for debugging and refactoring
- Module 14: UML and modeling

**Biggest risk:** Something looks like running code and is not. Recorded, simulated and really executed programs get different labels. Nothing that learners type is executed on a server in this phase.

**Finished when** every example in the editor was verified in CI, and everything in the editor can also be done with a screen reader.

## Phase 4: SOLID and design patterns

- Modules 9, 10, 11 and 16: SOLID, more design principles with GRASP, all 23 patterns and 15 others, code smells
- Refactoring in small, animated steps with tests that stay green
- Comparison of similar patterns, and cases from real software
- Pages _SOLID laboratory_ and _Design patterns gallery_

**Biggest risk:** Patterns appear as goals. Each one therefore also says when to avoid it, and which language feature makes it unnecessary.

**Finished when** all 23 patterns have an experiment, a diagram, tested code and sources.

## Phase 5: Object City

- An original 3D city whose buildings lead to the lessons that exist by then
- Missions, recurring characters and simulations that use the same engine as the 2D pictures
- Graphics that adapt to the device
- An equal way through the same content without 3D. It already exists: the roadmap and the lessons

**Biggest risk:** Beauty without learning. Each mission needs a learning goal and a prediction before it is drawn.

**Finished when** the first scene needs at most 5 MiB, runs at 60 frames per second on a computer and 30 on a phone, and each mission can be finished without seeing it.

## Phase 6: Accounts

- API with FastAPI and PostgreSQL, container setup, documented interface
- Sign-in, progress on several devices, bookmarks, notes, preferences, optional achievements
- Dashboard that shows knowledge by concept
- Editing lessons in a protected area

**Already prepared:** [data models](docs/architecture/data-models.md#part-2-planned-for-phase-6), rules for [merging progress](docs/architecture/data-models.md#merging-local-and-synchronized-progress), and a plan for [hosting](docs/deployment/hosting.md#later-api-and-database).

**Biggest risk:** Personal data. Learning without an account stays possible, we store as little as we can, and deleting an account really deletes.

**Finished when** progress from two devices merges without losing anything, restoring a backup was practiced, and a security review by a person found no serious gap.

## Phase 7: Advanced learning

- Modules 12, 13, 15, 17, 18 and 19: advanced OOP, exceptions, testing, architecture, 20 projects, interviews and exams
- Further programming languages up to the planned 28
- Further translations, and two languages side by side
- Professor mode for the lecture hall, Research mode with sources and evidence
- Mock exams with explanations, architecture explorer

**Biggest risk:** Quantity over quality. A module opens only when it meets the same standard as the first lesson.

**Finished when** a learner can go from module 1 to 19 without a gap.

## Phase 8: Advanced tools and AI

- Optional AI tutor that answers from reviewed lessons and names its sources
- Personal suggestions for repetition
- UML to code and code to UML, with a list of what is lost on the way
- Execution of learner code, only with isolated infrastructure and a security design that was reviewed first
- Lessons for use without internet, further accessibility settings, narration

**Biggest risk:** A tutor that is wrong with confidence. Its answers are marked as generated, and everything works without it.

**Finished when** attempts to break out of the code execution fail in tests, costs have a limit, and the platform stays complete with AI switched off.

## Phase 9: Ready for production

- Reviews by people: accessibility, security, translations, content
- Tests on real phones and in older browsers
- Acceptance by students, and a study of whether the lessons teach
- Going online, monitoring with consent, operation manual
- Engineering case study and demonstration of the whole product

**Finished when** every review is signed by a person, and all values are measured with real visitors.

---

## Things with many parts

The brief lists them without always naming a phase. Where it is silent, this is our proposal.

| From the brief | Phase 1 | Later |
| --- | --- | --- |
| 15 learning modes | Real life, Developer | 2: Explain like I'm five, Student, Revision · 3: Laboratory, Debugging · 4: Architect · 6: Gamified · 7: Professor, Exam, Interview, Research, Bilingual · 8: AI tutor |
| 15 reading options | Reduced motion, no motion, large text, full keyboard use | 2: settings for dyslexia, color vision, reading mode, focus mode, Zen mode, low performance, data saver, print · 7: presentation · 8: offline, simplified presentation for screen readers |
| 12 appearances | Light, dark, system | 2: the other nine |
| 28 programming languages | Python, TypeScript | 2: JavaScript and Java (offered since December 26, 2026), C# (offered since December 31, 2026), C++ · 7: the other 22 |
| 15 languages for texts | English, Arabic | 2: the other six of the first eight · 7: Italian, Portuguese, Korean, Turkish, Hindi, Russian, Dutch |
| 10 animated experiences | Class to object | 2: encapsulation, inheritance, polymorphism, abstraction, relationships, memory · 3: time travel through programs · 4: SOLID, patterns |
| Motivation and repetition | Quiz with explanations | 2: flashcards, spaced repetition, knowledge by concept · 6: achievements, points, streaks, challenges, certificates, all optional |
| 19 modules | First lesson of module 2 | [Curriculum](docs/curriculum/curriculum.md#order-of-the-modules) |
| 31 pages | Start, roadmap, lesson, error pages | [Sitemap](docs/product/sitemap.md#planned-pages) |

## Rules for every phase

1. A phase starts and ends as [AGENTS.md](AGENTS.md#a-phase-from-start-to-end) describes. Its first task is to turn "Finished when" into criteria that can be checked.
2. Unfinished things do not appear in the navigation.
3. The app keeps working all the time, and old progress is never lost without a message.
4. Reviews by people are tracked separately and never replaced by an AI review.
