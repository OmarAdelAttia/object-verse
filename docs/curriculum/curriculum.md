# Curriculum specification

19 modules lead from a first variable to software architecture. This document says what each module teaches, what learners can do afterwards and how that is checked.

**State:** The first lessons of modules 2 to 8 are open. Everything else is planned and not written yet.

The app reads the module list from [`content/curriculum/modules.json`](../../content/curriculum/modules.json). Tests check that it has 19 modules, that every prerequisite exists and that no prerequisites form a circle. If this document and that file disagree, the file is right.

Related documents: [analogies and where they end](analogies.md), [lesson format](lesson-format.md), [rubrics](rubrics.md), [claims and sources](claims-and-sources.md).

## How every lesson teaches

Predict → interact → observe → understand → code → apply.

1. A lesson opens with an everyday situation and a question. The learner decides before seeing the answer.
2. The learner acts, and the picture, the state, the code and a sentence show the same event.
3. Only then does the idea get its technical name.
4. The lesson says where its analogy ends.
5. The last question uses an example the learner has not seen before. That is the one that shows whether the idea was understood.

Two rules hold in every module. A feature that a language does not have is never shown as if it existed. Instead, the lesson shows the closest idiomatic alternative and names the difference. A simplified picture of memory or of a runtime is labelled as simplified.

## Order of the modules

```mermaid
flowchart LR
  M1["1 Programming foundations"]
  M2["2 Classes and objects"]
  M3["3 Encapsulation"]
  M4["4 Abstraction"]
  M5["5 Inheritance"]
  M6["6 Polymorphism"]
  M7["7 Object relationships"]
  M8["8 Memory and lifecycle"]
  M9["9 SOLID"]
  M10["10 Design principles"]
  M11["11 Design patterns"]
  M12["12 Advanced OOP"]
  M13["13 Exceptions and resources"]
  M14["14 UML and modeling"]
  M15["15 Testing"]
  M16["16 Code smells"]
  M17["17 Architecture"]
  M18["18 Projects"]
  M19["19 Interviews and exams"]
  M2 --> M3 --> M4 --> M6
  M2 --> M5 --> M6
  M2 --> M7
  M2 --> M8
  M6 --> M9
  M7 --> M9
  M9 --> M10 --> M16
  M9 --> M11
  M6 --> M12
  M8 --> M12
  M8 --> M13
  M7 --> M14
  M6 --> M15
  M11 --> M17
  M11 --> M18
  M15 --> M18
  M6 --> M19
  M1 -. "helps in Developer mode" .-> M2
```

Module 2 needs no module before it, because its Real life mode needs no programming. Module 1 is for people who want to read and write the code as well.

| Phase | Modules               | Level        |
| ----- | --------------------- | ------------ |
| 1     | 2 (first lesson)      | Beginner     |
| 2     | 1, rest of 2, 3, 4, 5 | Beginner     |
| 2     | 6, 7, 8               | Intermediate |
| 3     | 14                    | Intermediate |
| 4     | 9, 10, 11, 16         | Intermediate |
| 7     | 13, 15, 19            | Intermediate |
| 7     | 12, 17, 18            | Advanced     |

## How learning is checked

Each module has the same five checks. They use the [rubrics](rubrics.md) and never compare learners with each other.

| Check | When | Purpose |
| --- | --- | --- |
| Prediction | Before the key experiment | Makes a misconception visible to the learner |
| Quiz with feedback on every option | End of each lesson | Finds the ideas worth repeating |
| Transfer question | End of each lesson | Tests the idea in an unfamiliar situation |
| Exercise | From phase 2 | Tests whether the learner can produce code, not only read it |
| Delayed recall | About one week later, optional | Tests what was kept |

## Sources

The sources named below are starting points. On 2026-12-20 each page was opened once and, for papers, author, title, year and DOI were compared with the Crossref record. Their passages have not been read for these modules yet. Before a lesson cites a source, somebody reads the passage and records it in the [claim table](claims-and-sources.md).

Textbooks used across several modules, in the editions the library can provide:

- Gamma, Helm, Johnson, Vlissides: _Design Patterns: Elements of Reusable Object-Oriented Software_
- Martin Fowler: _Refactoring_
- Bertrand Meyer: _Object-Oriented Software Construction_
- Joshua Bloch: _Effective Java_
- Robert C. Martin: _Clean Architecture_
- John Ousterhout: _A Philosophy of Software Design_
- Scott Meyers: _Effective Modern C++_
- Craig Larman: _Applying UML and Patterns_
- Eric Evans: _Domain-Driven Design_
- Freeman, Robson: _Head First Design Patterns_

---

## Module 1: Programming foundations

Phase 2 · Beginner · Builds on nothing

**Goal:** Give people who have never programmed the few ideas that all later modules use.

**Afterwards a learner can**

- trace a program of up to ten lines and state the value of each variable after every line,
- choose a condition, a loop or a function for an everyday task and give the reason,
- tell a parameter from an argument, and a local name from one outside the function,
- name one task each that suits procedural, functional and object-oriented code.

| Lesson | Topics |
| --- | --- |
| 1.1 Instructions | What programming is, algorithms, variables and constants, data types, primitive and composite types, operators |
| 1.2 Decisions and repetition | Conditional statements, loops |
| 1.3 Functions | Parameters and arguments, scope |
| 1.4 Where data lives | Memory fundamentals, data structures overview |
| 1.5 Ways to organize a program | Programming paradigms: procedural, functional and object-oriented programming. History of OOP, why OOP exists, benefits and limitations, when to use OOP and when other paradigms are more appropriate |

- **Experience:** A kitchen robot follows a recipe one line at a time. Variables are labelled jars.
- **Assessment:** Trace tables, and a recipe that the learner repairs.
- **Starting points:** [Python tutorial: control flow](https://docs.python.org/3/tutorial/controlflow.html), [Python functional programming guide](https://docs.python.org/3/howto/functional.html), Dahl and Nygaard 1966 on SIMULA ([doi:10.1145/365813.365819](https://doi.org/10.1145/365813.365819)), Kay 1993 on Smalltalk ([doi:10.1145/155360.155364](https://doi.org/10.1145/155360.155364)).

## Module 2: Classes and objects

Phase 1 (first lesson, open) and phase 2 (the others) · Beginner · Builds on nothing

**Goal:** Understand that one description can produce many independent things.

**Afterwards a learner can**

- predict which object a method call changes,
- tell identity, state and behavior apart in an example they have not seen before,
- recognize when two names refer to one object,
- write a class whose constructor leaves no attribute without a value,
- decide whether data belongs to the class or to each instance, and show the bug that the wrong choice causes,
- say whether two variables hold the same object, equal objects or neither, and keep equality and hashing consistent.

| Lesson | Topics | State |
| --- | --- | --- |
| 2.1 Classes and objects | Classes, objects, instances, object identity, state, behavior, attributes, methods, constructors, `this` and `self`, object references. First look at shared members | Open, draft |
| 2.2 Building objects | Object creation, initialization, default, parameterized and copy constructors, constructor overloading, constructor chaining | Planned |
| 2.3 Instance or class | Instance members, static members, class members, fields, properties | Planned |
| 2.4 Same or equal | Object comparison, object equality, value equality, reference equality, equality and hashing contracts | Planned |
| 2.5 From first to last | Object lifecycle, destructors, finalizers, object serialization | Planned |
| 2.6 Classes inside classes | Nested classes, inner classes, anonymous classes | Planned |

- **Experience:** The car factory. The learner builds up to four cars and works on one of them.
- **Assessment:** Prediction about Car B, two transfer questions about phones, six quiz questions.
- **Language notes:** A Python class has one `__init__`, so variants use default values or class methods. Java has deprecated `finalize` for removal, and Python does not guarantee that `__del__` runs for objects that still exist when the interpreter exits. Lesson 2.5 compares the languages instead of teaching one rule.
- **Starting points:** The sources of lesson 2.1 are in the [claim table](claims-and-sources.md). For 2.4: [Java `Object`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html) (contracts of `equals` and `hashCode`).

## Module 3: Encapsulation

Phase 2 (first lesson open, the others planned) · Beginner · Builds on module 2

**Goal:** Let an object protect its own rules.

**Afterwards a learner can**

- name the invariant of a class and list the operations that could break it,
- rewrite a class with open data so that no sequence of calls breaks its invariant, and prove it with a test,
- choose the narrowest access level with which a given program still works,
- explain why a class with a getter and a setter for every field can still be poorly encapsulated.

| Lesson | Topics | State |
| --- | --- | --- |
| 3.1 Encapsulation | Data hiding, information hiding, controlled state changes, business rules, validation, object invariants. First look at read-only properties | Open, draft |
| 3.2 Who may see what | Access modifiers: public, private, protected, internal, package-level access | Planned |
| 3.3 Doors, not windows | Getters, setters, properties, good and poor encapsulation | Planned |
| 3.4 Objects that never change | Immutable objects, encapsulation versus abstraction | Planned |

- **Experience:** An open cash box beside a cash machine. Both start with 100. The learner writes balances, pays in and takes out. The box does everything and breaks its rules, the machine checks every request, refuses with a reason and keeps a list of changes that always adds up to its balance.
- **Assessment:** Prediction about a withdrawal of 150. Two transfer questions about a prepaid meter: the learner finds the operation that breaks its rule, chooses a repair, and tries to break the repaired meter. Seven quiz questions.
- **Language notes:** Python relies on naming conventions. TypeScript checks `private` only while compiling, and `#private` also at run time.
- **Starting points:** The sources of lesson 3.1 are in the [claim table](claims-and-sources.md#lesson-31-encapsulation). For the others: Parnas 1972 ([doi:10.1145/361598.361623](https://doi.org/10.1145/361598.361623)), [Java access control](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html), [MDN: private elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements).

## Module 4: Abstraction

Phase 2 (first lesson open, the others planned) · Beginner · Builds on module 3

**Goal:** Say what something does without saying how.

**Afterwards a learner can**

- separate, for a given device, what its user must know from what may stay hidden,
- write one interface for two different implementations and a client that works with both,
- choose between an interface and an abstract class for a described case and defend the choice,
- find the detail that a leaky abstraction lets through, and name the consequence.

| Lesson | Topics | State |
| --- | --- | --- |
| 4.1 Abstraction | Contracts, interfaces, implementation hiding, clients, appropriate abstraction levels. First look at protocols and interfaces | Open, draft |
| 4.2 Promises | Interfaces, protocols, pure virtual functions | Planned |
| 4.3 Half finished on purpose | Abstract classes, abstract methods, interface versus abstract class | Planned |
| 4.4 When the inside leaks out | Abstract data types, leaky abstractions, abstraction versus encapsulation | Planned |

- **Experience:** A bean machine beside a capsule machine, each with water for 3 cups. Both keep the same contract: _Brew_ gives a cup or says no when the tank is empty, and _Fill_ fills the tank. _See inside_ makes both housings transparent, and the learner sees that each machine runs different steps. A program that calls the steps of the bean machine itself works there and stops at its first line on the capsule machine.
- **Assessment:** Prediction about the steps of the bean machine tried on the capsule machine. Two transfer questions about a light switch: the learner exchanges the bulb behind the switch and finds that nothing changes for its user, then meets a smart bulb that breaks the promise of the switch. Seven quiz questions.
- **Language notes:** Python names the contract with a `Protocol`, TypeScript with an `interface`. Neither needs a class to name it. Python finds a missing method only when the line runs, TypeScript before the program runs.
- **Starting points:** The sources of lesson 4.1 are in the [claim table](claims-and-sources.md#lesson-41-abstraction). For the others: [Python `abc`](https://docs.python.org/3/library/abc.html), [Python protocols](https://typing.python.org/en/latest/spec/protocol.html), Liskov 1987 ([doi:10.1145/62138.62141](https://doi.org/10.1145/62138.62141)).

## Module 5: Inheritance

Phase 2 (first lesson open, the others planned) · Beginner · Builds on module 2

**Goal:** Share behavior between related classes, and know when not to.

**Afterwards a learner can**

- predict which method runs when parent and child both define it, including a call through `super`,
- put the constructor calls of a hierarchy with three levels in order,
- work out the method resolution order of a small diamond in Python,
- decide between inheritance and composition for five described cases, with a reason each,
- show a change in a base class that breaks a subclass.

| Lesson | Topics | State |
| --- | --- | --- |
| 5.1 Inheritance | Parent and child classes, base and derived classes, single, multilevel and hierarchical inheritance, method lookup, method overriding, `super` and `base`. First look at constructor chaining | Open, draft |
| 5.2 Building in layers | Constructor inheritance rules, constructor chaining | Planned |
| 5.3 More than one parent | Multiple inheritance, hybrid inheritance, diamond problem, Method Resolution Order, virtual inheritance, mixins, traits | Planned |
| 5.4 Where sharing goes wrong | Sealed classes, final classes, fragile base class problem, inheritance versus composition | Planned |

- **Experience:** A car, a motorcycle and a truck share the wheels, the speed and three methods of `Vehicle`. Building a truck shows `Vehicle` setting its part before `Truck` adds its cargo bed. Each call visibly climbs from the class of the object to the method that runs: the motorcycle overrides _Accelerate_, the truck extends _Honk_ with `super` and adds _Load_, which the car and the motorcycle do not have.
- **Assessment:** Prediction about the accelerating motorcycle. Two transfer questions about bus tickets: a new fare in `Ticket` changes three of four prices, and the price of a student ticket climbs two levels. Seven quiz questions, two of them about running code, one about the order of the constructors and one about a garage that should keep its vehicles instead of extending `Vehicle`.
- **Language notes:** Java and C# allow one base class and many interfaces. C++ and Python allow several base classes. JavaScript links objects through prototypes. Go and Rust have no class inheritance. Python lets a constructor forget to call `super`, TypeScript refuses it.
- **Starting points:** The sources of lesson 5.1 are in the [claim table](claims-and-sources.md#lesson-51-inheritance). For the others: [Java: interfaces and inheritance](https://docs.oracle.com/javase/tutorial/java/IandI/index.html), [Python MRO](https://docs.python.org/3/howto/mro.html), [MDN: prototype chain](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain), [Effective Go](https://go.dev/doc/effective_go).

## Module 6: Polymorphism

Phase 2 (first lesson open, the others planned) · Intermediate · Builds on modules 4 and 5

**Goal:** Let one call do the right thing for different kinds of objects.

**Afterwards a learner can**

- predict which implementation runs, and say whether it is chosen while compiling or while running,
- replace a chain of conditions on a type by one polymorphic call while the tests stay green,
- sort code samples into subtype, parametric, ad hoc and coercion polymorphism,
- tell overloading from overriding,
- say which of three languages accepts a given program, and why (nominal, structural or duck typing).

| Lesson | Topics | State |
| --- | --- | --- |
| 6.1 Polymorphism | Subtype polymorphism, interface-based polymorphism, runtime polymorphism, method overriding, declared and run-time type, and why asking an object for its type breaks with every new kind | Open, draft |
| 6.2 Finding the right method | Virtual methods, dynamic dispatch, dynamic method resolution, late binding, early binding, static dispatch, compile-time polymorphism, virtual method tables as an implementation example | Planned |
| 6.3 The other kinds | Ad hoc polymorphism, method overloading, operator overloading, parametric polymorphism, generics, coercion polymorphism | Planned |
| 6.4 Does it fit? | Nominal typing, structural typing, duck typing, single dispatch, multiple dispatch | Planned |

- **Experience:** One checkout asks a card, cash, a phone wallet and a bank transfer for the same bill with one call, and each pays, or says no, in its own way. An instant transfer, a kind of bank transfer, joins without a change in the checkout, and its own way to pay replaces the one that it inherits.
- **Assessment:** Prediction about the instant transfer that joins the checkout. Two transfer questions about a media player: a radio station joins without a change in the player, and the podcast plays in its own way. Seven quiz questions, two of them about running code, one about a checkout that asks for the type and one about a gift voucher that joins without a change in the checkout.
- **Language notes:** Python chooses every method while the program runs and checks no annotation. TypeScript checks the declared type before the program runs, and under the rule `noImplicitOverride` it asks for `override`. C# overrides only members that the base class marks as `virtual` or `abstract`. Java and C# accept an object as an interface type only if its class, or a class that it inherits from, declares that interface.
- **Starting points:** The sources of lesson 6.1 are in the [claim table](claims-and-sources.md#lesson-61-polymorphism). For the others: Cardelli and Wegner 1985 ([doi:10.1145/6041.6042](https://doi.org/10.1145/6041.6042)), [TypeScript type compatibility](https://www.typescriptlang.org/docs/handbook/type-compatibility.html), [Python `functools`](https://docs.python.org/3/library/functools.html) (`singledispatch`).

## Module 7: Object relationships

Phase 2 · Intermediate · Builds on module 2

**Goal:** Describe how objects belong together, and who owns whom.

**Afterwards a learner can**

- name the relationship between two classes from a sentence and from code, and draw it with its multiplicity,
- decide whether a part may outlive its whole, and write code that matches,
- turn an inheritance relationship into delegation and say what improves and what it costs,
- compare two designs by coupling and cohesion and point to the lines that decide it.

| Lesson | Topics | Status |
| --- | --- | --- |
| 7.1 Object relationships | Association, aggregation, composition, dependency, generalization and realization, with is a, has a and uses a as plain words, and what happens to the parts when the whole goes | Open, draft |
| 7.2 Wholes and parts | Ownership in code, parts that move from one whole to another, shared parts, copies and references | Planned |
| 7.3 How many | Multiplicity, one-to-one, one-to-many, many-to-many and bidirectional relationships | Planned |
| 7.4 Working together | Object collaboration, delegation, object graphs, coupling, cohesion | Planned |

Lesson 7.1 already introduces aggregation and composition, which this plan first gave to lesson 7.2, because removing a whole is the experience of the module and needs both. Lesson 7.2 goes deeper into ownership.

- **Experience:** An assembly laboratory: car and engine, house and rooms, team and players, university and departments, doctor and patient. The learner removes the whole and sees what remains.
- **Assessment:** A short text about a library, from which the learner draws five relationships.
- **Starting points:** The sources of lesson 7.1 are in the [claim table](claims-and-sources.md#lesson-71-object-relationships). UML 2.5.1 itself stays unread, because the site of the OMG answered automated requests with HTTP 403 again on December 25, 2026. Larman, _Applying UML and Patterns_.

## Module 8: Memory and object lifecycle

Phase 2 · Intermediate · Builds on module 2

**Goal:** Know what a variable really holds, and what happens to objects nobody needs.

**Afterwards a learner can**

- draw names, references and objects after each line of a program with aliases,
- predict what a function can change through its parameter in two languages with different rules,
- choose between a shallow and a deep copy and show the bug that the wrong choice causes,
- mark in a drawing which objects can be collected, and explain why counting references misses a cycle,
- release a resource at a known moment with the means of the language.

| Lesson | Topics | Status |
| --- | --- | --- |
| 8.1 Names and objects | References, pointers, aliasing, value semantics, reference semantics, stack and heap as conceptual models | Open, draft |
| 8.2 Handing objects over | Parameter passing, pass by value, pass by reference, language-specific parameter behavior | Planned |
| 8.3 Copies | Shallow copying, deep copying, mutability, immutability, serialization and deserialization | Planned |
| 8.4 When nobody needs it | Object reachability, garbage collection, reference counting, circular references, memory leaks | Planned |
| 8.5 Giving things back | Resource ownership, RAII, smart pointers, context managers, deterministic cleanup, resource disposal, object pools | Planned |

Lesson 8.1 already shows one call with a parameter and a jar that nothing reaches, which this plan gives to lessons 8.2 and 8.4. The visualizer needs both to show what a name is: one that leads to no object any more, and one that exists only while a call runs. Lesson 8.2 goes on with a parameter that is bound to another object and with other languages, and lesson 8.4 with reference counting, cycles and leaks.

- **Experience:** A memory visualizer with variables, references, objects, call frames and reachability. Each simplification carries a label that says what a real runtime does differently.
- **Assessment:** The learner repairs a shared list, then a cycle, then a file that stays open.
- **Starting points:** The sources of lesson 8.1 are in the [claim table](claims-and-sources.md#lesson-81-names-and-objects). For the others: [Python `copy`](https://docs.python.org/3/library/copy.html), [Python `gc`](https://docs.python.org/3/library/gc.html), [Python `contextlib`](https://docs.python.org/3/library/contextlib.html), [.NET garbage collection](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals), [C++ RAII](https://en.cppreference.com/w/cpp/language/raii), [Rust ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html).

## Module 9: SOLID principles

Phase 4 · Intermediate · Builds on modules 6 and 7

**Goal:** Recognize five reasons why code becomes hard to change, and repair them.

**Afterwards a learner can**

- list who could ask for a change to a class, and split it accordingly,
- add behavior with a new class while tested code stays untouched,
- write the test that exposes a subtype which breaks the promise of its base type,
- split an interface by what its clients use,
- turn a dependency on a detail into a dependency on an abstraction that belongs to the policy,
- describe a case in which applying a principle makes a design worse.

| Lesson | Topics                          |
| ------ | ------------------------------- |
| 9.1    | Single Responsibility Principle |
| 9.2    | Open/Closed Principle           |
| 9.3    | Liskov Substitution Principle   |
| 9.4    | Interface Segregation Principle |
| 9.5    | Dependency Inversion Principle  |

Every lesson of this module contains an academic definition, a simple explanation, a real-life analogy, an interactive animation, a violating implementation and the problems it causes, an animated refactoring, the improved implementation, a UML comparison, unit tests, benefits, limitations, trade-offs, common misconceptions, real-world applications and interview questions.

- **Experience:** One tightly coupled ordering app is repaired step by step. Responsibilities, dependencies and test results change on screen.
- **Assessment:** A review of unfamiliar code: name the violated principle, the evidence and the smallest repair.
- **Starting points:** Liskov and Wing 1994 ([doi:10.1145/197320.197383](https://doi.org/10.1145/197320.197383)), Robert C. Martin on [the Single Responsibility Principle](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html), Meyer, _Object-Oriented Software Construction_.

## Module 10: More design principles

Phase 4 · Intermediate · Builds on module 9

**Goal:** Argue about design with shared words instead of taste.

**Afterwards a learner can**

- name the principle behind a review comment and the trade-off it brings,
- assign the responsibilities of a use case and name the GRASP principle for each decision,
- write precondition, postcondition and invariant of an operation and test them,
- say when duplication is cheaper than the wrong abstraction.

| Lesson | Topics |
| --- | --- |
| 10.1 Keep it small | DRY, KISS, YAGNI, Principle of Least Astonishment |
| 10.2 Talk to your neighbors | Separation of Concerns, Law of Demeter, Tell, Don't Ask, Command Query Separation |
| 10.3 Build from parts | Composition over Inheritance, program to an interface, Dependency Injection, Inversion of Control, favor immutability, high cohesion, low coupling |
| 10.4 Promises in code | Design by Contract |
| 10.5 Who does it? GRASP | Information Expert, Creator, Controller, Low Coupling, High Cohesion, Polymorphism, Pure Fabrication, Indirection, Protected Variations |

- **Experience:** The learner hands out responsibilities for a use case and watches the dependency graph change.
- **Assessment:** Two designs for one problem. The learner recommends one and names its weakness.
- **Starting points:** Meyer 1992 ([doi:10.1109/2.161279](https://doi.org/10.1109/2.161279)), Fowler on [Tell, Don't Ask](https://martinfowler.com/bliki/TellDontAsk.html), [Command Query Separation](https://martinfowler.com/bliki/CommandQuerySeparation.html) and [Dependency Injection](https://martinfowler.com/articles/injection.html), Larman for GRASP.

## Module 11: Design patterns

Phase 4 · Intermediate · Builds on module 9

**Goal:** Recognize recurring problems and the solutions that already have a name.

**Afterwards a learner can**

- identify a pattern and its participants in an unfamiliar class diagram,
- choose between two similar patterns by their intent, for example Strategy or State,
- implement a pattern and test the behavior it promises,
- replace a pattern by a language feature where that is simpler, for example a function instead of a Strategy class,
- name a situation in which the pattern is not worth its cost.

| Part | Patterns |
| --- | --- |
| Creational | Singleton, Factory Method, Abstract Factory, Builder, Prototype |
| Structural | Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy |
| Behavioral | Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor |
| Additional | Repository, Dependency Injection, MVC, MVP, MVVM, Specification, Unit of Work, Publish/Subscribe, Null Object, Object Pool, Service Layer, Module, Composite View, Data Mapper, Active Record |

Every pattern has an intent, a problem, a real-life analogy, an interactive simulation, participants, a UML diagram, a sequence diagram where it helps, an implementation in several languages, a practical application, advantages, disadvantages, alternatives, common mistakes, when to use and when to avoid it, a testing strategy and related patterns.

- **Experience:** A gallery in which every pattern has the same four views: problem, cooperation, diagram, code.
- **Assessment:** The learner gets a problem without the name of a pattern.
- **Starting points:** Gamma and others, _Design Patterns_. [How ObjectVerse itself uses patterns](../architecture/patterns.md) gives real examples.

## Module 12: Advanced object-oriented programming

Phase 7 · Advanced · Builds on modules 6 and 8

**Goal:** Use the stronger tools of a language and know their price.

**Afterwards a learner can**

- explain why a list of cars is not always usable as a list of vehicles,
- write a generic container with a constraint and show the error that the constraint prevents,
- tell value objects, entities and aggregates apart in a given domain,
- reproduce a race on shared mutable state in a deterministic simulation and remove it in two ways,
- use reflection or a decorator for one task and state what it costs.

| Lesson | Topics |
| --- | --- |
| 12.1 Types with gaps | Generics, templates, generic constraints, covariance, contravariance, invariance |
| 12.2 Programs that read programs | Reflection, metadata, attributes, annotations, decorators, metaprogramming, metaclasses |
| 12.3 Other ways to build objects | Prototype-based programming, multiple dispatch, delegates, events, fluent interfaces, extension methods |
| 12.4 Modeling a domain | Records, value objects, entities, aggregates, domain services, dependency injection containers |
| 12.5 Objects and time | Thread safety, concurrency, shared mutable state, object synchronization |

- **Experience:** Two clerks work on one account. The learner chooses the order of their steps and finds the one that loses money.
- **Assessment:** Type puzzles, and a race that has to be reproduced before it is repaired.
- **Starting points:** [TypeScript generics](https://www.typescriptlang.org/docs/handbook/2/generics.html), [C# variance](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/concepts/covariance-contravariance/), [DDD reference](https://www.domainlanguage.com/ddd/reference/).

## Module 13: Exceptions and resources

Phase 7 · Intermediate · Builds on module 8

**Goal:** Fail clearly, and always give back what was opened.

**Afterwards a learner can**

- decide whether a failure should be an exception, a result or a bug to repair,
- trace an exception through three calls, including the cleanup code,
- design a small exception hierarchy that callers can handle on two levels,
- write code that releases its resource on every path, and prove it with a test that fails halfway.

| Lesson | Topics |
| --- | --- |
| 13.1 Something went wrong | Exceptions, exception classes, custom exceptions, exception hierarchies, error propagation |
| 13.2 Who should know? | Error handling strategies, checked exceptions, unchecked exceptions, result types, fail-fast principles |
| 13.3 Cleaning up | Resource cleanup, exception safety, resource management patterns |

- **Experience:** The ATM from module 3, which now fails in the middle of a withdrawal.
- **Assessment:** The learner decides for eight failures who should handle them.
- **Starting points:** [Python: errors and exceptions](https://docs.python.org/3/tutorial/errors.html), [Java: exceptions](https://docs.oracle.com/javase/tutorial/essential/exceptions/index.html), [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines).

## Module 14: UML and system modeling

Phase 3 · Intermediate · Builds on module 7

**Goal:** Draw a design, read somebody else's, and move between diagram and code.

**Afterwards a learner can**

- say which of several code samples a class diagram allows,
- draw a class diagram and a sequence diagram for a described use case,
- translate a diagram with five classes into code and back, and list what was lost on the way,
- choose the kind of diagram that answers a given question.

| Lesson | Topics |
| --- | --- |
| 14.1 Structure | Class diagrams, object diagrams, UML notation, visibility symbols, relationship arrows, multiplicity |
| 14.2 Behavior | Sequence diagrams, activity diagrams, state machine diagrams |
| 14.3 The big picture | Use case diagrams, component diagrams, package diagrams |
| 14.4 Diagram and code | Translating UML into code, translating code into UML, interactive diagram construction |

- **Experience:** The UML laboratory, with keyboard editing.
- **Assessment:** One text, one diagram, and a comparison with a model solution that lists differences instead of a score.
- **Starting points:** UML 2.5.1 (unconfirmed, see module 7), Larman.

## Module 15: Testing object-oriented programs

Phase 7 · Intermediate · Builds on module 6

**Goal:** Test what an object promises, so that its inside can change.

**Afterwards a learner can**

- write a test that states a rule of an object and survives a refactoring,
- choose a stub, a fake, a mock or a spy for a case and name the risk of the choice,
- run one set of contract tests against several implementations of an interface,
- find the missing test that lets a given mutant survive despite full coverage.

| Lesson | Topics |
| --- | --- |
| 15.1 Rules, not lines | Unit testing, fixtures, testing behavior, testing invariants, testing state transitions |
| 15.2 Stand-ins | Test doubles: mocks, stubs, fakes, spies. Dependency injection for testing |
| 15.3 Bigger pieces | Integration testing, end-to-end testing, testing polymorphic contracts |
| 15.4 Tests first | Test-driven development, behavior-driven development, refactoring safely |
| 15.5 What tests do not say | Code coverage limitations, mutation testing fundamentals |

- **Experience:** The learner changes one rule of the car and sees which tests notice. The tests are the real ones of this project.
- **Assessment:** Ten mutants, of which the learner has to catch as many as possible with few tests.
- **Starting points:** Fowler, [Mocks Aren't Stubs](https://martinfowler.com/articles/mocksArentStubs.html), [Python `unittest.mock`](https://docs.python.org/3/library/unittest.mock.html).

## Module 16: Code smells and refactoring

Phase 4 · Intermediate · Builds on module 10

**Goal:** Notice trouble early and repair it in small, safe steps.

**Afterwards a learner can**

- name a smell in unfamiliar code and point to the evidence,
- choose a refactoring and apply it in steps, with green tests after each,
- argue when a smell should stay.

| Lesson | Topics |
| --- | --- |
| 16.1 Too much in one place | God Object, God Class, Large Class, Long Method, long parameter lists |
| 16.2 One change, many edits | Shotgun Surgery, Divergent Change, Duplicated Code, Data Clumps, Primitive Obsession |
| 16.3 Too close | Feature Envy, Inappropriate Intimacy, tight coupling, circular dependencies |
| 16.4 Good intentions | Deep inheritance, Refused Bequest, excessive abstraction, premature optimization, dead code, Spaghetti Code |

- **Experience:** Before and after, with every step in between.
- **Assessment:** One class with three smells. The learner decides the order of the repairs.
- **Starting points:** Fowler, _Refactoring_, the [refactoring catalog](https://refactoring.com/catalog/) and [Code Smell](https://martinfowler.com/bliki/CodeSmell.html).

## Module 17: Software architecture

Phase 7 · Advanced · Builds on module 11

**Goal:** Decide where the borders of a system run, and write down why.

**Afterwards a learner can**

- draw the direction of the dependencies in a system and find the ones that break its rule,
- compare two architectures by how they cope with three given changes,
- place a border between two modules and say what may cross it,
- write an Architecture Decision Record that names the rejected alternative.

| Lesson | Topics |
| --- | --- |
| 17.1 Which way dependencies point | Dependency direction, Layered Architecture, Clean Architecture, Hexagonal Architecture, Onion Architecture |
| 17.2 One system or several | Modular monoliths, microservices fundamentals, API boundaries, Event-Driven Architecture |
| 17.3 The language of the domain | Domain-Driven Design |
| 17.4 Deciding | Architectural trade-offs, Architecture Decision Records, scalable software design |

- **Experience:** An architecture explorer whose first example is ObjectVerse itself.
- **Assessment:** A decision record, reviewed with a checklist.
- **Starting points:** Cockburn, [Hexagonal architecture](https://alistair.cockburn.us/hexagonal-architecture), Martin, [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html), Lewis and Fowler, [Microservices](https://martinfowler.com/articles/microservices.html), Nygard, [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions).

## Module 18: Real-world projects

Phase 7 · Advanced · Builds on modules 11 and 15

**Goal:** Use everything at once, on something worth showing.

**Afterwards a learner can**

- turn a one-page description into a domain model with its invariants,
- deliver one complete feature with tests,
- document two design decisions with their alternatives,
- extend the system without breaking existing tests.

| Size | Projects |
| --- | --- |
| Small | Bank Account System, Student Management System, Library Management System, Shopping Cart, Parking Management System |
| Medium | University Registration System, Notification System, Payment Processing System, Restaurant Ordering System, Elevator Simulation, Inventory Management System, Car Rental System, Hotel Reservation System, Transportation Booking System |
| Large | E-commerce Platform, Smart Home System, Original Turn-based RPG Game, Food Delivery Application, Social Media Application, AI Agent Management System |

Each project contains requirements, user stories, domain models, UML diagrams, an architecture, an implementation, unit tests, design decisions, refactoring opportunities and extension challenges.

- **Assessment:** A project review with a rubric for correctness, design, tests and explanation.

## Module 19: Interviews and exams

Phase 7 · Intermediate · Builds on module 6

**Goal:** Explain under pressure what one already understands.

**Afterwards a learner can**

- answer a definition question with an example and a limit,
- predict the output of short unfamiliar programs and explain it,
- improve a flawed class and talk through the trade-offs,
- solve a small design problem from requirements to classes.

| Part | Topics |
| --- | --- |
| Interviews | Frequently asked OOP interview questions, junior-level, mid-level and senior-level questions, architecture discussions, low-level system design interviews |
| University exams | University examination questions, multiple-choice questions, true or false questions, output prediction |
| Practice | Debugging challenges, refactoring challenges, timed assessments |
| Feedback | Detailed model answers, explanations for every incorrect answer |

- **Experience:** Exam mode. The timer is optional, because not everybody can work against a clock.
- **Assessment:** The module is itself an assessment. It reports by concept and leads back to the lesson that explains it.
