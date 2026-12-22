# Claims and sources

Every factual statement of the open lessons with the passage that supports it. Publisher, edition and access details of each source are in the references file of the lesson, which is also the list that learners see: [`classes-and-objects.json`](../../content/references/classes-and-objects.json) and [`encapsulation.json`](../../content/references/encapsulation.json).

**How to read the check column**

- **Read**: the passage was opened and says what the lesson says. This was done by AI on 2026-12-19 and 2026-12-20 for lesson 2.1, and on 2026-12-21 for lesson 3.1. It is a technical self-check and not an academic review.
- **Run**: confirmed by running the program in the tests.
- **Open**: not confirmed yet.

**Reviewer and status:** No person has reviewed a claim so far, so every row has the reviewer "none" and the status "draft". Reviewers use the last column for their initials, the date and the new status: technically checked, human reviewed or revision required.

## Lesson 2.1: Classes and objects

| # | Claim | Where in the lesson | Source and section | Check | Reviewer, date, status |
| --- | --- | --- | --- | --- | --- |
| 1 | A class describes the data its instances hold and the operations they support | Step 1, concept _Class_ | Python Software Foundation, [Python tutorial 9](https://docs.python.org/3/tutorial/classes.html) · Oracle, [What Is a Class?](https://docs.oracle.com/javase/tutorial/java/concepts/class.html) | Read | none, draft |
| 2 | Writing a class does not create an instance | Steps 1 and 9 | [Python tutorial 9.3.2](https://docs.python.org/3/tutorial/classes.html#class-objects): instantiation creates the object | Read | none, draft |
| 3 | An object has an identity, a state and a behavior | Concept _Object_ | Identity: [Python data model 3.1](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types) · State and behavior: Oracle, [What Is an Object?](https://docs.oracle.com/javase/tutorial/java/concepts/object.html) | Read, but no single source names all three. A textbook reference is welcome | none, draft |
| 4 | An object is an instance of the class it was created from | Concept _Instance_ | Oracle, [What Is a Class?](https://docs.oracle.com/javase/tutorial/java/concepts/class.html) | Read | none, draft |
| 5 | An attribute is a named value stored in an object. TypeScript calls it a field or a property | Concept _Attribute_ | [Python tutorial 9.3.3](https://docs.python.org/3/tutorial/classes.html#instance-objects) · Microsoft, [TypeScript handbook, Fields](https://www.typescriptlang.org/docs/handbook/2/classes.html#fields) | Read | none, draft |
| 6 | A method is defined in a class and called on one object | Concept _Method_ | [Python tutorial 9.3.4](https://docs.python.org/3/tutorial/classes.html#method-objects) · [TypeScript handbook, Methods](https://www.typescriptlang.org/docs/handbook/2/classes.html#methods) | Read | none, draft |
| 7 | `self` and `this` stand for the object that was called | Step 6, Developer mode | [Python tutorial 9.3.4](https://docs.python.org/3/tutorial/classes.html#method-objects) · [TypeScript handbook, `this` at Runtime](https://www.typescriptlang.org/docs/handbook/2/classes.html#this-at-runtime-in-classes) | Read. **Simplified:** in TypeScript, `this` depends on how the function is called, so a method taken out of its object loses it | none, draft |
| 8 | The identity of an object never changes | Concepts _Identity_ and _State_ | [Python data model 3.1](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types) | Read | none, draft |
| 9 | Two objects with equal state are still two objects | Step 2, concept _Identity_, quiz question 3 | Mozilla, [MDN, Comparing objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects#comparing_objects) | Read, run | none, draft |
| 10 | State is the values of the attributes at a given moment | Concept _State_ | Oracle, [What Is an Object?](https://docs.oracle.com/javase/tutorial/java/concepts/object.html) · [Python tutorial 9](https://docs.python.org/3/tutorial/classes.html) | Read | none, draft |
| 11 | Behavior is the operations an object supports, and how they use and change its state | Concept _Behavior_, quiz question 6 | Oracle, [What Is an Object?](https://docs.oracle.com/javase/tutorial/java/concepts/object.html) | Read | none, draft |
| 12 | A constructor runs when an object is created and gives it its starting state | Concept _Constructor_, quiz question 5 | [Python tutorial 9.3.2](https://docs.python.org/3/tutorial/classes.html#class-objects) · [TypeScript handbook, Constructors](https://www.typescriptlang.org/docs/handbook/2/classes.html#constructors) | Read | none, draft |
| 13 | In Python, `__init__` sets up an object that already exists | Concept _Constructor_ | [Python data model 3.3.1](https://docs.python.org/3/reference/datamodel.html#object.__init__) | Read | none, draft |
| 14 | Values that belong to the class exist once, however many objects there are | Step 6, _Shared values_ | [Python tutorial 9.3.5](https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables) · [TypeScript handbook, Static Members](https://www.typescriptlang.org/docs/handbook/2/classes.html#static-members) | Read | none, draft |
| 15 | A list created in the class body is shared by all objects. A list created in the constructor belongs to one | Step 6, common mistake | [Python tutorial 9.3.5](https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables), which shows the same mistake | Read, run | none, draft |
| 16 | Several names can refer to one object. A change through one name is visible through the other | Step 8, quiz question 4 | [Python tutorial 9.1](https://docs.python.org/3/tutorial/classes.html#a-word-about-names-and-objects) · [MDN, Comparing objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects#comparing_objects) | Read, run | none, draft |
| 17 | An assignment does not copy the object | Interview question 3 | [Python tutorial 9.2](https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces) · [MDN, Comparing objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects#comparing_objects) | Read | none, draft |
| 18 | In Python, `is` compares identity, and a class can define `==` with `__eq__` | Interview question 2 | [Python data model 3.1](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types) and [3.3.1](https://docs.python.org/3/reference/datamodel.html#object.__eq__) | Read, run (`is`) | none, draft |
| 19 | In TypeScript, `===` is true for two objects only if they are the same object | Interview question 2 | [MDN, Comparing objects](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects#comparing_objects) | Read, run | none, draft |
| 20 | In Python and JavaScript, a class is itself an object and can hold data | First analogy limit | [Python tutorial 9.3.2](https://docs.python.org/3/tutorial/classes.html#class-objects) · [TypeScript handbook, Static Members](https://www.typescriptlang.org/docs/handbook/2/classes.html#static-members) ("the class constructor object itself") | Read | none, draft |
| 21 | Python and JavaScript can free the memory of an object once nothing refers to it any more | Second analogy limit | [Python data model 3.1](https://docs.python.org/3/reference/datamodel.html#objects-values-and-types) · Mozilla, [MDN, Memory management](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management) | Read. The lesson says "can", because an implementation may postpone or omit it | none, draft |
| 22 | Some languages clean up with a destructor or a finalizer | Quiz question 5, feedback | [Python data model 3.3.1](https://docs.python.org/3/reference/datamodel.html#object.__del__) | Read | none, draft |
| 23 | Every program prints exactly the output shown under it | Steps 6, 8 and 9 | [`examples.test.ts`](../../packages/language-adapters/test/examples.test.ts) runs all six programs in both languages | Run | none, draft |
| 24 | The class in the lesson behaves like the animation | Workshop, _Code_ tab | [`parity.test.ts`](../../packages/language-adapters/test/parity.test.ts) compares both with the simulation | Run | none, draft |
| 25 | The advice in "When is a class worth it?" | Step 6 | Design judgment without a source. A reviewer should agree or disagree | Open | none, draft |
| 26 | UML separates a class from an instance specification | Not used in the lesson | Object Management Group, [UML 2.5.1](https://www.omg.org/spec/UML/2.5.1/) | Open. The site refused automated access | none, draft |

### Deliberate simplifications

| In the lesson | In reality |
| --- | --- |
| A car uses fuel only when it accelerates | A real car also uses fuel at a steady speed. The lesson says so |
| A refused method returns `False` | Real code might raise an exception instead. Module 13 compares both |
| Attributes of the car can be changed from outside | Module 3 protects them. The lesson does not claim that open attributes are good style |
| The browser shows a simulation of the code | The _Code_ tab says so. No learner code and no Python runs in the browser |

## Lesson 3.1: Encapsulation

| # | Claim | Where in the lesson | Source and section | Check | Reviewer, date, status |
| --- | --- | --- | --- | --- | --- |
| 1 | Encapsulation means hiding the internal state of an object and requiring all interaction to go through its methods | Concept _Encapsulation_ | Oracle, [What Is an Object?](https://docs.oracle.com/javase/tutorial/java/concepts/object.html) | Read | none, draft |
| 2 | Data belongs together with the operations that change it | Concept _Encapsulation_, simple definition | D. L. Parnas, [On the Criteria To Be Used in Decomposing Systems into Modules](https://doi.org/10.1145/361598.361623), 1972, p. 1056: a data structure and the procedures that access and modify it are one module | Read in a scanned copy, because the publisher refuses automated requests | none, draft |
| 3 | Private fields with getters and setters that accept any value protect nothing | Concept _Encapsulation_, quiz question 2, step 8, "When is encapsulation worth it?" | Microsoft, [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/classes.html), Getters / Setters: a get and set pair without extra logic is very rarely useful | Read. That such a pair protects nothing is our conclusion, which the meter of step 8 shows | none, draft |
| 4 | In Python a leading underscore is only a convention, and the attribute can still be read and written | Concept _Data hiding_, quiz questions 1 and 6, first analogy limit | Python Software Foundation, [Python tutorial 9.6](https://docs.python.org/3/tutorial/classes.html#private-variables) | Read | none, draft |
| 5 | TypeScript checks `private` only while it compiles. A `#` field stays private while the program runs, and code outside the class cannot even name it | Concept _Data hiding_, quiz question 6 | [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/classes.html), Member Visibility, Caveats · Mozilla, [MDN, Private elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements) | Read | none, draft |
| 6 | Information hiding hides design decisions that are likely to change, behind an interface that reveals as little as possible | Concept _Information hiding_, quiz question 5 | Parnas 1972, The Criteria (p. 1056) and Conclusion (p. 1058) | Read in a scanned copy | none, draft |
| 7 | An invariant is established by every constructor and kept by every public operation | Concept _Invariant_, quiz question 3 | eiffel.org, [Design by Contract](https://www.eiffel.org/doc/eiffel/ET-_Design_by_Contract_%28tm%29%2C_Assertions_and_Exceptions), Class invariants. Its class ACCOUNT has the invariant of the lesson: the balance equals the total of the deposits | Read. **Simplified:** "whenever other code can look at it" stands for the moments between two public calls | none, draft |
| 8 | A business rule defines or constrains some aspect of the business. In a program it decides which changes of data are allowed | Concept _Business rule_ | Business Rules Group, [Defining Business Rules](https://www.businessrulesgroup.org/first_paper/BRG-whatisBR_3ed.pdf), pp. 2 and 4–5 | Read | none, draft |
| 9 | Design by Contract states a condition on the arguments as a precondition, which the caller has to meet and the method may rely on | Concept _Validation_ | eiffel.org, Design by Contract, Preconditions | Read | none, draft |
| 10 | Assigning a property without a setter raises `AttributeError` in Python | Concept _Read-only property_, step 2, quiz question 7 | Python Software Foundation, [`property()`](https://docs.python.org/3/library/functions.html#property) · [Descriptor guide, Properties](https://docs.python.org/3/howto/descriptor.html#properties) | Read, run | none, draft |
| 11 | In TypeScript, a getter without a setter makes the property read-only, and the compiler refuses the assignment | Concept _Read-only property_, step 2 | [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/classes.html), Getters / Setters | Read, run: the type check of the examples expects exactly this error in `write-refused.ts` | none, draft |
| 12 | Assigning a property that has only a getter throws a `TypeError` in strict JavaScript and is ignored otherwise | Concept _Read-only property_, quiz question 7 | Mozilla, [MDN, setting getter-only property](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Getter_only) | Read, run | none, draft |
| 13 | Hiding data protects against mistakes, not against attackers | Quiz question 1, first analogy limit | Oracle, [Controlling Access](https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html), Tips: access levels help to ensure that errors from misuse cannot happen · [Python tutorial 9.6](https://docs.python.org/3/tutorial/classes.html#private-variables): name mangling is designed mostly to avoid accidents | Read | none, draft |
| 14 | A constructor cannot refuse by returning `false`, so it raises an error instead | Step 6, part _Constructor_ | Tried on 2026-12-21: Python raises `TypeError: __init__() should return None, not 'bool'`. TypeScript 6.0.3 reports TS2409 as soon as the class has a field. JavaScript ignores the returned `false` and creates the object anyway | Run | none, draft |
| 15 | A getter that returns a list hands out the list itself, and a change to it reaches the object | Step 6, common mistake | The programs `history-leak-wrong` and `history-leak-right` · [Python tutorial 9.1](https://docs.python.org/3/tutorial/classes.html#a-word-about-names-and-objects) | Read, run | none, draft |
| 16 | Every program prints exactly the output shown under it | Steps 6, 8 and 9 | [`examples.test.ts`](../../packages/language-adapters/test/examples.test.ts) runs all six programs in both languages | Run | none, draft |
| 17 | The classes in the lesson behave like the animation | Workbench, _Code_ tab | [`bank-parity.test.ts`](../../packages/language-adapters/test/bank-parity.test.ts) gives the same requests to the simulation and to both classes in both languages, and compares every state | Run | none, draft |
| 18 | The advice in "When is encapsulation worth it?" | Step 6 | Design judgment. That data without rules can stay a record with public fields agrees with the [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/classes.html), Getters / Setters. A reviewer should agree or disagree | Open | none, draft |

### Deliberate simplifications

| In the lesson | In reality |
| --- | --- |
| No withdrawal of more than 500 | An invented limit. Rules of real banks differ by country, bank and account. The lesson says so |
| The cash machine is the account | A real cash machine is only a window to an account that the bank keeps elsewhere. The lesson says so |
| No overdraft, fees, daily limits or transfers that take time | Real accounts have them. The lesson says so |
| Amounts are whole numbers | Money has smaller units. The lesson leaves them out, so that every number stays readable |
| A refused method returns `False` | Real code might raise an exception instead. Module 13 compares both |
| The browser shows a simulation of the code | The _Code_ tab says so. No learner code and no Python runs in the browser |

## Lesson 4.1: Abstraction

| # | Claim | Where in the lesson | Source and section | Check | Reviewer, date, status |
| --- | --- | --- | --- | --- | --- |
| 1 | Abstraction reduces complexity by hiding the technical details of a system behind a simpler interface | Concept _Abstraction_, quiz question 1 | Mozilla, [MDN Glossary: Abstraction](https://developer.mozilla.org/en-US/docs/Glossary/Abstraction) | Read | none, draft |
| 2 | The methods of an object form its interface with the outside world. A class that implements an interface promises a behavior, and the compiler checks this contract when the program is built | Concepts _Interface_, _Contract_ and _Implementation_ | Oracle, [What Is an Interface?](https://docs.oracle.com/javase/tutorial/java/concepts/interface.html) | Read | none, draft |
| 3 | A Python class keeps a protocol when it has all members of the protocol. It does not have to name the protocol | Concept _Interface_, mix-up, step 6 part _Contract_ | Python Software Foundation, [PEP 544](https://peps.python.org/pep-0544/), Subtyping relationships with other types, Explicitly declaring implementation. The PEP calls itself a historical document | Read | none, draft |
| 4 | Python does not check type hints while the program runs. Protocols are meant for static type checkers | Concept _Interface_, mix-up | Python Software Foundation, [`typing`](https://docs.python.org/3/library/typing.html#typing.Protocol), the note of the introduction, `Protocol` and `@runtime_checkable` | Read | none, draft |
| 5 | In TypeScript, `implements` only checks that the class can be treated as the interface. It changes nothing in the class | Concept _Interface_, mix-up, step 6 part _Bean machine_ | Microsoft, [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/classes.html#implements-clauses), implements Clauses, Cautions | Read | none, draft |
| 6 | TypeScript compares types by their members, which is called structural typing, so a class fits an interface also without `implements` | Concept _Interface_, mix-up | Microsoft, [TypeScript handbook, Type Compatibility](https://www.typescriptlang.org/docs/handbook/type-compatibility.html) | Read | none, draft |
| 7 | A class that keeps a contract has to do what the contract promises. Operations with the right names are not enough | Concept _Contract_, step 8 with the smart bulb, the rule of step 8, recap | B. Liskov, [Data Abstraction and Hierarchy](https://www.cs.tufts.edu/~nr/cs257/archive/barbara-liskov/data-abstraction-and-hierarchy.pdf), OOPSLA '87 Addendum, 1987, p. 25, 3.3 Type Hierarchy: operations of the right names and signatures are not enough, they must also do the same things | Read in a scanned copy, because doi:10.1145/62138.62141 could not be opened by an automated request | none, draft |
| 8 | A contract says what each operation needs from the code that calls it, its client, and what the operation does | Concepts _Contract_ and _Client_ | eiffel.org, [Design by Contract](https://www.eiffel.org/doc/eiffel/ET-_Design_by_Contract_%28tm%29%2C_Assertions_and_Exceptions), Design by Contract basics, Preconditions | Read | none, draft |
| 9 | Each module hides a design decision that is likely to change, behind an interface that reveals as little as possible | Concepts _Implementation hiding_ and _Level of abstraction_ | D. L. Parnas, [On the Criteria To Be Used in Decomposing Systems into Modules](https://doi.org/10.1145/361598.361623), 1972, The Criteria (p. 1056) and Conclusion (p. 1058) | Read in a scanned copy, because the publisher refuses automated requests | none, draft |
| 10 | In Python a leading underscore makes a name private only by convention, so `_pierce()` can still be called | Concept _Implementation hiding_, step 6 part _Private steps_, second analogy limit | Python Software Foundation, [Python tutorial 9.6](https://docs.python.org/3/tutorial/classes.html#private-variables) | Read | none, draft |
| 11 | A `#` method of a TypeScript class cannot be named outside the class, and JavaScript itself enforces it | Concept _Implementation hiding_, step 6 part _Private steps_, second analogy limit | Mozilla, [MDN, Private elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements) | Read | none, draft |
| 12 | Python raises `AttributeError` when a line calls a method that the object does not have, and only when that line runs | Quiz question 4, _Code_ tab | Python Software Foundation, [Built-in Exceptions, AttributeError](https://docs.python.org/3/library/exceptions.html#AttributeError) · [`coffee-parity.test.ts`](../../packages/language-adapters/test/coffee-parity.test.ts) runs such a call in Python | Read, run | none, draft |
| 13 | TypeScript refuses such a call before the program runs, with error TS2339, and JavaScript throws a `TypeError` | Quiz question 4, _Code_ tab | [`coffee-parity.test.ts`](../../packages/language-adapters/test/coffee-parity.test.ts) asks the TypeScript compiler. The type check of the examples expects the error in `quiz-missing-step.ts`, and the program prints `TypeError` when it runs | Run | none, draft |
| 14 | Every program prints exactly the output shown under it | Steps 6, 8 and 9 | [`examples.test.ts`](../../packages/language-adapters/test/examples.test.ts) runs all six programs in both languages | Run | none, draft |
| 15 | The classes in the lesson behave like the animation | Workbench, _Code_ tab | [`coffee-parity.test.ts`](../../packages/language-adapters/test/coffee-parity.test.ts) gives the same requests to the simulation and to both classes in both languages, and compares the water and the order of the steps | Run | none, draft |
| 16 | Abstraction and encapsulation answer different questions: what users see, and how the data and rules behind it stay safe | Concept _Abstraction_, mix-up, quiz question 7, interview | Our wording, built on claim 1 and on claim 1 of lesson 3.1. Sources use both words in overlapping ways. A reviewer should agree or disagree | Open | none, draft |
| 17 | The advice in "When is an abstraction worth it?" | Step 6 | Design judgment: an interface for a class with one way of working and no reason for a second adds a layer, and a contract must not hide what users need. A reviewer should agree or disagree | Open | none, draft |

### Deliberate simplifications

| In the lesson | In reality |
| --- | --- |
| A machine brews with three steps | Real machines have many more parts and sensors. The classes grind, heat and pump nothing, they only count the water. The lesson says so |
| A full tank holds water for 3 cups | An invented number, so that a tank is empty after a few presses |
| One machine, one inside | In code one interface can have many implementations at the same time. The lesson says so |
| `brew()` returns `False` when the tank is empty | Real code might raise an exception instead. Module 13 compares both |
| The smart bulb ignores every first, third and fifth switch-on | An invented fault, so that the broken promise shows at the first try |
| The browser shows a simulation of the code | The _Code_ tab says so. No learner code and no Python runs in the browser |

## Adding or changing a claim

1. Open the page and read the passage.
2. Add or extend the source in the references file, with section, access date and `check`.
3. Add a row to this table.
4. Set the review status of the lesson back to `draft` if a reviewed statement changed.
