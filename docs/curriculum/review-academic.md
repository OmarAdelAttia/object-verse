# Academic review packages: lessons 2.1, 3.1, 4.1, 5.1, 6.1, 7.1 and 8.1

For an instructor who teaches object-oriented programming. Each lesson has its own package and can be reviewed alone.

**Status: pending for all seven lessons.** Nobody has reviewed them yet. Until that happens, the app calls their texts drafts.

**Time needed:** about 60 minutes for each lesson, and more for each further programming language. **Not needed:** any knowledge of the project or of web development.

## What we ask for

Please answer one question: _May students learn from this lesson?_ Wrong, misleading or missing statements matter most. Remarks on wording or design are welcome, but second.

Where a text depends on the programming language, it exists once for each language, and the switch shows one of them. Please read _Developer_ mode, the code, the quiz and the interview questions of each lesson once with each programming language: Python, TypeScript, JavaScript, Java and C#. JavaScript lacks some words that the lessons teach, and [ADR 0023](../decisions/0023-javascript-stand-ins.md) explains what the lessons write instead. A program in Java or C# runs only after its compiler has accepted it: where a lesson shows a line that the compiler refuses, the code shows the message of `javac` 25.0.4 or of the C# compiler of the .NET SDK 10.0.405 instead of an output. [ADR 0026](../decisions/0026-java-compact-files-and-watched-classes.md) and [ADR 0028](../decisions/0028-csharp-top-level-programs-and-roslyn-watch.md) explain why the programs are compact source files and top-level statements without a class around them. The [compatibility matrix](language-compatibility.md) says what each language offers and where they differ.

How to start the app is described in the [README](../../README.md#run-it).

## Lesson 2.1: Classes and objects

### What to look at

1. Open the lesson as a student would: start page → _Start the first lesson_. It takes about 20 minutes. Use _Real life_ for the first half and _Developer_ for the second.
2. Answer two quiz questions wrongly on purpose and read the feedback.
3. Read its part of the [claim table](claims-and-sources.md#lesson-21-classes-and-objects). Rows 3, 7, 25 and 26 have open points.
4. Look at the [rubrics](rubrics.md), especially "Independent object state".

### Questions

| # | Question | Answer |
| --- | --- | --- |
| 1 | Is the definition of each of the nine terms correct and precise enough for a first course? |  |
| 2 | Does the lesson create a misconception that has to be corrected later? |  |
| 3 | Is it right to introduce identity before equality and to leave hashing for later? |  |
| 4 | Is the simplified explanation of `this` acceptable in a first lesson? |  |
| 5 | Are the three limits of the factory analogy the important ones? Is one missing? |  |
| 6 | Does each quiz question test the concept it names? Can a wrong option be defended as correct? |  |
| 7 | Is the advice in "When is a class worth it?" sound? |  |
| 8 | Do the phone questions show transfer, or can they be answered by memory? |  |
| 9 | Does the lesson fit your course? Which terms do you use differently? |  |

## Lesson 3.1: Encapsulation

### What to look at

1. Open the lesson as a student would: start page → module 3, _Encapsulation_. It takes about 20 minutes. Use _Real life_ for the first half and _Developer_ for the second.
2. In the experiment, try to break the cash machine: 0, −50, 600, more than it holds, and a new balance written directly. Do the same with the cash box.
3. Answer two quiz questions wrongly on purpose and read the feedback.
4. Read its part of the [claim table](claims-and-sources.md#lesson-31-encapsulation). Rows 3, 7 and 18 have open points.

### Questions

| # | Question | Answer |
| --- | --- | --- |
| 1 | Are the eight terms correct, and kept apart well enough for a first course: encapsulation, data hiding, information hiding, invariant, business rule, validation, controlled state change, read-only property? |  |
| 2 | Is it right to define encapsulation by the rules that an object keeps, and not by private fields? |  |
| 3 | Are validation, business rules and invariants told apart correctly? Is the remark on preconditions in Design by Contract fair? |  |
| 4 | Is the open cash box a fair picture of data without encapsulation, or does it exaggerate? |  |
| 5 | Are the three limits of the cash machine analogy the important ones? Is one missing? |  |
| 6 | Is it acceptable that a refused withdrawal returns false instead of raising an exception? Module 13 compares both |  |
| 7 | Does each quiz question test the concept it names? Can a wrong option be defended as correct? Question 5 assumes that no other code used the private names, which Python does not enforce |  |
| 8 | Do the meter questions show transfer, or can they be answered by memory? |  |
| 9 | Is the advice in "When is encapsulation worth it?" sound? |  |
| 10 | Does the lesson fit your course? Which terms do you use differently? |  |
| 11 | In C# the balance is a property with a public `get` and a `private set` accessor. The lesson calls it read-only for other code and adds that C# itself calls a property read-only only if it has no `set` accessor. Is that clear enough, or would you teach a property without `set` and a field behind it? |  |

## Lesson 4.1: Abstraction

### What to look at

1. Open the lesson as a student would: start page → module 4, _Abstraction_. It takes about 20 minutes. Use _Real life_ for the first half and _Developer_ for the second.
2. In the steps _Look inside_ and _Test the promise_, press _See inside_, then _By hand_ on both machines. Brew until both tanks are empty, and fill one.
3. Answer two quiz questions wrongly on purpose and read the feedback.
4. Read its part of the [claim table](claims-and-sources.md#lesson-41-abstraction). Rows 16 and 17 are our own judgment, and rows 7 and 9 were checked in scanned copies.

### Questions

| # | Question | Answer |
| --- | --- | --- |
| 1 | Are the seven terms correct, and kept apart well enough for a first course: abstraction, interface, contract, implementation, implementation hiding, client, level of abstraction? |  |
| 2 | Is it right to show abstraction with two machines that keep one contract, instead of with one machine and its hidden inside? |  |
| 3 | Is "abstraction decides what users see, encapsulation keeps the data and rules behind it safe" a fair distinction for a first course, or does it oversimplify? |  |
| 4 | The bean machine keeps the contract and still shows its steps. Is it right to present a program that calls those steps as depending on one implementation? |  |
| 5 | Is it fair to call a `Protocol` in Python and an `interface` in TypeScript named contracts, although Python checks nothing while the program runs? |  |
| 6 | Are the three limits of the coffee machine analogy the important ones? Is one missing? |  |
| 7 | Is it acceptable that `brew()` returns false with an empty tank instead of raising an exception? Module 13 compares both |  |
| 8 | Does each quiz question test the concept it names? Can a wrong option be defended as correct? Question 4 has one correct option for Python, TypeScript, JavaScript, Java and C#, which refuse the call at different times |  |
| 9 | Is the smart bulb a fair first look at substitution, before the lesson names Liskov's principle? |  |
| 10 | Is the advice in "When is an abstraction worth it?" sound? |  |
| 11 | Does the lesson fit your course? Which terms do you use differently? |  |
| 12 | JavaScript has no interfaces, so the contracts `CoffeeMachine` and `Bulb` are comments, and the lesson says that nothing checks them before the program runs. Is a comment a fair stand-in for a first course, or would you show another idiom, such as a base class whose methods throw? [ADR 0023](../decisions/0023-javascript-stand-ins.md) gives our reasons |  |

## Lesson 5.1: Inheritance

### What to look at

1. Open the lesson as a student would: start page → module 5, _Inheritance_. It takes about 20 minutes. Use _Real life_ for the first half and _Developer_ for the second.
2. Build all three vehicles and watch the order in which _Vehicle_ and _Truck_ set their parts. Let the car honk, the motorcycle accelerate and the truck honk and load, and try to load the car.
3. In the step _Try a new example_, change the fare and ask each ticket for its price.
4. Answer two quiz questions wrongly on purpose and read the feedback.
5. Read its part of the [claim table](claims-and-sources.md#lesson-51-inheritance). Rows 8, 12 and 22 are open, and row 4 explains why the lesson says that private fields are part of every subclass object.

### Questions

| # | Question | Answer |
| --- | --- | --- |
| 1 | Are the seven terms correct, and kept apart well enough for a first course: inheritance, base class and subclass, single, multilevel and hierarchical inheritance, method lookup, overriding, `super`, constructor chaining? |  |
| 2 | The lesson says that a private field of the base class is part of every truck, while only the code of the base class may use it. The Java tutorial says that private members are "not inherited". Does the lesson explain this difference well enough, in the mix-up of _Inheritance_ and in quiz question 6? |  |
| 3 | The picture shows a call that looks in the class of the object and then climbs to the base class. Is this a fair model of method lookup in Python, TypeScript, JavaScript, Java and C# for a first course? In C# it holds because the base class marks `virtual` each method that a subclass replaces |  |
| 4 | Lesson 5.1 shows the order of the constructors, and lesson 5.2 is planned for constructor rules. Is the first look enough, and is the mix-up about constructors that are inherited in Python and not in Java correct? |  |
| 5 | Is the vehicle family a good first example, although the curriculum warns against inheritance that only shares code? Does _When is inheritance worth it?_ balance it? |  |
| 6 | Are the three limits of the vehicle analogy the important ones? Is one missing? |  |
| 7 | Are the ticket classes a fair transfer: a reduced ticket that halves the price above it, a student ticket two levels down and a free ticket that replaces the price? |  |
| 8 | Does each quiz question test the concept it names? Can a wrong option be defended as correct? |  |
| 9 | Are the names multilevel and hierarchical inheritance used as in your course? Which textbook would you cite for them? |  |
| 10 | Is the advice in "When is inheritance worth it?" sound, in particular the trailer that may never accelerate as a reason not to inherit? |  |
| 11 | Does the lesson fit your course? Which terms do you use differently? |  |
| 12 | JavaScript has no `protected`, so the helper of `Vehicle` is `_speedUp`, and the lesson says that the underscore only asks code outside the family not to call it. Is that clear enough, and is the underscore the idiom that you would teach? |  |
| 13 | In C# the initial values of the fields of a subclass are set before the constructor of its base class runs, and the body of its constructor after it. Concept _Constructor chaining_ and interview question 3 say so for C#. Is that the right depth for a first course, and is _Calls base first_ still the right name for the correct program? |  |

## Lesson 6.1: Polymorphism

### What to look at

1. Open the lesson as a student would: start page → module 6, _Polymorphism_. It takes about 20 minutes. Use _Real life_ for the first half and _Developer_ for the second.
2. Pay with each way to pay, then again with cash and the phone wallet until they say no. Add the instant transfer, pay with it and with the ordinary bank transfer, and compare the receipts.
3. In the step _Try a new example_, add the radio station and press Play on each item.
4. Answer two quiz questions wrongly on purpose and read the feedback.
5. Read its part of the [claim table](claims-and-sources.md#lesson-61-polymorphism). Rows 14 and 17 are open, and row 4 rests on a scanned copy of the paper by Liskov.

### Questions

| # | Question | Answer |
| --- | --- | --- |
| 1 | Are the seven terms correct, and kept apart well enough for a first course: polymorphism, subtype polymorphism, interface-based polymorphism, overriding, run-time polymorphism, declared and run-time type, asking for the type? |  |
| 2 | The lesson teaches one kind, the same call answered by different classes, and leaves overloading, generics and coercion to lesson 6.3. Is that a fair first scope, and does the mix-up of _Polymorphism_ name the other kinds correctly? |  |
| 3 | The interface is a protocol in Python and an interface in TypeScript, and the lesson says that a class fits both by its members, while Java and C# need the class, or a class that it inherits from, to declare the interface. Is this correct, and is it too much before lesson 6.4, which is planned for typing? |  |
| 4 | The lesson says that a call looks for the method by its name, from the class of the object upward, and runs the first one that it finds, as lesson 5.1 showed. It leaves method tables and choices made by the compiler to lesson 6.2. Is that enough for a first course? |  |
| 5 | The instant transfer replaces the `pay` of the bank transfer, and the picture marks that `pay` as _Did not run_. Is it clear enough that an ordinary bank transfer still runs its own `pay`? |  |
| 6 | Is the pitfall fair: a checkout that asks for the type with `isinstance` or `instanceof`, treats the instant transfer like an ordinary transfer and fails for the wallet? The lesson adds that such tests are not wrong in themselves |  |
| 7 | Are the three limits of the checkout analogy the important ones? Is one missing? |  |
| 8 | Is the media player a fair transfer: a song that uses the play of `Media`, a film and a podcast with a play of their own, and a radio station that joins without a change in the player? |  |
| 9 | Does each quiz question test the concept it names? Can a wrong option be defended as correct? |  |
| 10 | The mix-up of _Subtype polymorphism_ names the Liskov substitution principle, which lesson 9.3 teaches. Does this look ahead help, or does it distract? |  |
| 11 | Is the advice in _When is polymorphism worth it?_ sound, in particular that a refund is not a payment with a negative bill? |  |
| 12 | Does the lesson fit your course? Which terms do you use differently? |  |
| 13 | In JavaScript the contract `PaymentMethod` is a comment, and the declared type of quiz question 2 is a JSDoc comment, `/** @type {BankTransfer} */`, which JavaScript ignores. Do the concept _Declared type and run-time type_ and quiz question 2 still make sense in JavaScript? |  |
| 14 | C# replaces a method only where the base class marks it `virtual` and the subclass `override`. For a method that is not `virtual`, the declared type chooses the method. The C# texts of the lesson say so, and the `Pay` of `BankTransfer` is `virtual`. Is that enough, or should the lesson show a method that is not `virtual` as well? |  |

## Lesson 7.1: Object relationships

### What to look at

1. Open the lesson as a student would: start page → module 7, _Object relationships_. It takes about 20 minutes. Use _Real life_ for the first half and _Developer_ for the second.
2. Build the house and put the team together, then demolish the house and dissolve the team. Try to take the kitchen out, and let a player leave and join again.
3. In the step _Try a new example_, recycle the novel and close the library.
4. Answer two quiz questions wrongly on purpose and read the feedback.
5. Read its part of the [claim table](claims-and-sources.md#lesson-71-object-relationships). The definitions come from a reference for UML class diagrams by Microsoft, not from the UML specification, which could not be read. Row 12 is open.

### Questions

| # | Question | Answer |
| --- | --- | --- |
| 1 | Are the seven terms correct, and kept apart well enough for a first course: association, aggregation, composition, dependency, generalization, realization, unreachable object? |  |
| 2 | The curriculum planned aggregation and composition for lesson 7.2. Lesson 7.1 introduces them, because removing a whole is the experience of the module. Is that a fair order? |  |
| 3 | The lesson does not say that UML deletes the parts with their composite. In Python, TypeScript, JavaScript, Java and C# it shows the same moment through reachability: nothing reaches the house any more, and only the house reached its rooms. Is that correct, and is it the right picture for a first course? |  |
| 4 | Is the refusal fair: the house keeps its rooms because the class `House` offers no method that hands one out, which the lesson calls a decision of the class and not a rule of the language? |  |
| 5 | The mix-up of _Aggregation_ says that in code an aggregation often looks exactly like a plain association. Is that accurate, or too strong? |  |
| 6 | Is the pitfall fair: a team that makes its players, so that two teams make two players named Sam? |  |
| 7 | Are the three limits of the comparison with a house and a team the important ones? Is one missing? |  |
| 8 | Is the transfer fair: a book that makes its pages, and a library that holds books from outside? |  |
| 9 | Does each quiz question test the concept it names? In particular: is _a car has an engine_ correctly answered as an association whose kind depends on whether the engine may outlive the car? |  |
| 10 | The lesson uses is a, has a and uses a as plain words, without a source. Do your students know them, and is the warning that has a is not is a enough? |  |
| 11 | Is the advice in _When should a whole own its parts?_ sound, in particular not to decide by how close the parts feel? |  |
| 12 | Does the lesson fit your course? Which terms do you use differently? |  |

## Lesson 8.1: Names and objects

### What to look at

1. Open the lesson as a student would: start page → module 8, _Memory and object lifecycle_. It takes about 20 minutes. Use _Real life_ for the first half and _Developer_ for the second, with Python first and then TypeScript.
2. In the research laboratory, make a sample through _Today_, give _Backup_ the same jar and add a reading. Then give _Today_ a new sample, unhook _Backup_ and measure a sample.
3. In _Developer_, ask a name that refers to nothing for a reading, once in Python and once in TypeScript.
4. In the step _Try a new example_, correct the shared document through the link, then change your copy.
5. Answer two quiz questions wrongly on purpose and read the feedback.
6. Read its part of the [claim table](claims-and-sources.md#lesson-81-names-and-objects). Rows 13 to 16 were checked by running the programs, the others by reading the sources.

### Questions

| # | Question | Answer |
| --- | --- | --- |
| 1 | Are the nine terms correct, and kept apart well enough for a first course: reference, alias, identity, reference semantics, value semantics, pointer, frame, call stack and heap, unreachable object? |  |
| 2 | The lesson calls the call stack and the heap a model, which does not say where a machine keeps each byte. Is that the right level for a first course? |  |
| 3 | Concept _Value semantics_ says that Python numbers are objects that names share, and that they only seem to be copied because no operation can change them. Is that accurate, and helpful at this point? |  |
| 4 | Concept _Reference semantics_ says that passing a reference is not call by reference, as the Python documentation says of passing by assignment. Is the wording right for TypeScript too? |  |
| 5 | A jar that no label reaches leaves in the same step. _Developer_ says that CPython frees most such objects at once and a JavaScript engine when its collector runs. Is that correct, and is the simplification acceptable? |  |
| 6 | Concept _Pointer_ explains a term of C++ in a lesson about Python, TypeScript, JavaScript, Java and C#. It says that the specification of Java calls references pointers, that C# has pointers only in unsafe code and that `id()` is the address only in CPython, and the picture numbers the objects instead. Is it right to name pointers here at all? |  |
| 7 | _Developer_ shows one refusal for different reasons: Python would stop with an `AttributeError` and JavaScript with a `TypeError` while the program runs, and TypeScript would not compile the line. Is that fair to every language? |  |
| 8 | Are the three limits of the comparison with labels and jars the important ones? Is one missing? |  |
| 9 | Is the transfer fair: a link to a shared document, and a copy of it? |  |
| 10 | Does each quiz question test the concept it names? In particular: is question 7 about `id()` right for a first course? |  |
| 11 | Is the advice in _When should two names share one object?_ sound, in particular to hand out a copy or an object that cannot change? |  |
| 12 | Does the lesson fit your course? Which terms do you use differently? |  |
| 13 | In C# the readings are `int` values, a value type, while a `Sample` is an object of a class. The mix-up of _Value semantics_ adds that a number becomes an object only when it is boxed. Is that accurate, and does boxing belong in a first course? |  |

## Record a finding

| # | Lesson, step and text | Problem | Severity (wrong, misleading, unclear, wish) | Suggested text | Source |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |

## Decision

| Lesson | Correct | Correct after the listed changes | Has to be revised and reviewed again |
| --- | --- | --- | --- |
| 2.1 Classes and objects | [ ] | [ ] | [ ] |
| 3.1 Encapsulation | [ ] | [ ] | [ ] |
| 4.1 Abstraction | [ ] | [ ] | [ ] |
| 5.1 Inheritance | [ ] | [ ] | [ ] |
| 6.1 Polymorphism | [ ] | [ ] | [ ] |
| 7.1 Object relationships | [ ] | [ ] | [ ] |
| 8.1 Names and objects | [ ] | [ ] | [ ] |

| Name | Position and institution | Date |
| ---- | ------------------------ | ---- |
|      |                          |      |

Name and institution appear in the project only if the reviewer agrees: yes / no.

## What happens with the result

The author changes the lesson, updates the claim table and sets `review.content` in the lesson files. A test in [`content.test.ts`](../../packages/educational-content/test/content.test.ts) currently rejects the status `human-reviewed`, so that nobody sets it by accident. It is changed together with this document. The sentence in the footer of the app changes at the same time.
