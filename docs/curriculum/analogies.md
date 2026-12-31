# Analogies and where they end

An everyday picture opens the door to an idea, and then it starts to mislead. Every lesson therefore says where its analogy ends. This list is the starting point for lesson authors.

**State:** Draft. The analogies of modules 2 to 8, classes and objects, encapsulation, abstraction, inheritance, polymorphism, object relationships and memory, are used in lessons so far. An instructor has not reviewed the list.

**How to use it**

- Show the situation first. Name the concept only after the learner has acted.
- Say the limit in the lesson, in the learner's words, near the formal definition.
- Use a different situation for the transfer question. Otherwise it only tests memory. The two extra situations in the first table serve that purpose.

## Fundamentals

| Concept | Main analogy | Where it ends | Two more situations |
| --- | --- | --- | --- |
| Class | A blueprint used to construct houses | The blueprint is only paper. In Python and JavaScript, a class is itself an object in the running program and can hold data | The card design of a library, a form that every student fills in |
| Object | One house built from the blueprint | A finished house can be rebuilt in ways its plan never mentioned. Many languages allow only what the class declares | One printed library card, one phone from the production line |
| Attribute | The color of a car | Paint belongs to one car. An attribute can hold a reference to something that other objects hold too | The balance of an account, the charge of a battery |
| Method | Starting a car | Every car contains its own starter. Objects of one class normally share the code and differ only in their data | Ringing a phone, flipping a light switch |
| Constructor | Configuring a vehicle while it is made | A factory works for hours, and people see half-finished cars. A constructor finishes before anybody else gets the object. In Python, the object already exists when `__init__` runs | Filling in a new library card, setting up a new phone |
| Encapsulation | An open cash box beside a cash machine (ATM) that checks every request before it changes anything | Steel protects a cash machine from thieves. Private data only protects an object from careless code, and in Python it is just a naming convention. A real cash machine is only a window to an account that the bank keeps elsewhere, while in the lesson the machine is the account. The rules of the lesson are simplified: no overdraft, fees or daily limits | A prepaid electricity meter, which the lesson uses for its transfer question. A vending machine |
| Abstraction | Two coffee machines with the same buttons, a bean machine and a capsule machine, whose housings can be made transparent | One machine has one inside. One interface can have many unrelated implementations at the same time. The housing of a real machine is hard to open, while in Python nothing stops a program from calling `_pierce()`. The steps only stand for real work: the classes only count the water | A light switch on the wall, which the lesson uses for its transfer question. A steering wheel |
| Inheritance | A family of vehicles: a car, a motorcycle and a truck build on what every vehicle has and does, and each adds or changes a little | Everyday categories only describe. Inheritance also couples: a change in `Vehicle` reaches every subclass, also those that other people wrote. A real truck is built in one go, while the constructor of `Truck` hands its wheels to the one of `Vehicle` and goes on when that one has finished. Python lets a constructor forget that call, TypeScript does not. Speeds, the top speed and the three crates only stand for real behavior | Kinds of tickets of a bus company, used as the new example of the lesson. Kinds of bank accounts |
| Polymorphism | One checkout that asks every way to pay for the same bill: a card, cash, a phone wallet, a bank transfer and an instant transfer, each of which pays in its own way | A cashier sees what is handed over and may treat it differently. The calling code does not know which object it received, and it should not ask. Real payments involve banks, fees, networks and laws, while each way to pay in the lesson only counts its own money with invented numbers. How long a transfer takes depends on the bank and the country, while in the code the whole difference is one overridden method | "Play" on a song, a film, a podcast and a radio station, which the lesson uses for its transfer question. "Print" for a photo or a letter |
| Interface | A standardized electrical socket | A socket also guarantees the voltage. Most language interfaces check names and types, not whether the behavior is right | A menu that all branches of a restaurant share, a driving license category |
| Composition | A house containing rooms, under an explicit ownership model. Used in lesson 7.1 | Rooms can never leave a house. In code, ownership is a decision, and many languages do not check it | An order and its lines, a book and its pages, the transfer of lesson 7.1 |
| Aggregation | A football team containing players who exist independently. Used in lesson 7.1 | A player has a contract with rules. In code, the difference from a plain association is often only the intention of the author | A playlist and its songs, a course and its students, a library and its books |
| Association | A doctor treating patients | Both people remember the relationship. In code, each direction has to be stored and kept consistent | A driver and a car, a teacher and a course |
| Dependency | A photographer using a camera | A photographer keeps the camera for years. A dependency may last for a single method call | A cook who reads a recipe, a traveler at a ticket machine |
| Exception | An ATM rejecting an invalid withdrawal | The ATM shows a message and waits. An exception leaves the current work and travels through the callers until one of them handles it | A parcel that comes back, a canceled train |
| Reference | Labels on the jars of a laboratory: each label points to one jar, and a second label can point to the same jar. Used in lesson 8.1 | You can see where a real jar stands. Python, TypeScript, JavaScript, Java and C# promise no place: a program only follows a reference, compares two, or moves a name to another object. The picture draws the readings inside the jar, while in Python the list is an object of its own | Two links to one shared document, the transfer of lesson 8.1. Two contact entries for the same person, although an entry holds a copied number that can be out of date, while a reference leads to the object itself |
| Call frame | A small board of its own for one measurement, laid on top of the board of the lab and taken away when the measurement is finished. Used in lesson 8.1 | The board holds labels only, never jars. A real board could keep a jar on it, but a frame holds names, and an object that a name outside the frame still reaches stays | The note pad of one phone call, the order slip of one table in a restaurant |
| Unreachable object | A jar that no label points to any more: nobody can ever find it again, so it is cleared from the shelf. Used in lesson 8.1 | A cleaner asks whether a sample is still needed. The language only asks whether something still reaches the object, and it frees the object when it chooses: CPython at once for most objects, a JavaScript engine when its collector runs | A locker whose keys are all lost, a file that no folder lists any more |
| Immutability | A finalized receipt that needs a new document for a correction | Paper can still be altered by hand. An immutable object offers no operation for that, but it may refer to something that can change | A printed boarding pass, a written chess position |

## SOLID

| Principle | Analogy | Where it ends |
| --- | --- | --- |
| Single Responsibility | Restaurant staff with clearly separated responsibilities | The principle does not say "one task per class". It asks who would request a change. A class can have several methods and still one reason to change |
| Open/Closed | Adding compatible appliances to an existing power strip | The strip has sockets because somebody foresaw appliances. Code needs its extension points in the right place, and a wrong guess costs as much as none. Nothing is closed against every change |
| Liskov Substitution | Replacement batteries that satisfy the required behavior | Size and voltage can be measured from outside. A subtype also has to keep promises that no compiler checks: accept at least the same input and break no rule of the base type |
| Interface Segregation | Different controls for customers and kitchen staff | Separate controls in a restaurant keep people out. The principle is not about permission. It keeps clients from depending on operations they do not use |
| Dependency Inversion | Appliances that depend on standardized connections | A public body defines the electrical standard. In code, the abstraction usually belongs to the part that needs it, and the detail adapts |

## Design patterns

### Creational

| Pattern | Analogy | Where it ends |
| --- | --- | --- |
| Singleton | The central control system of a building | A building has one control room for physical reasons. "One instance" in code usually means one per process, and it is global state that tests share |
| Factory Method | Restaurants that each produce their signature meal | A branch may change the whole kitchen. A subclass replaces only the step that creates the object. The rest stays in the base class |
| Abstract Factory | Matching furniture collections | Customers may mix collections. Preventing the mixture is the point of the pattern. A new kind of furniture changes every factory |
| Builder | Customizing a pizza | Nobody minds an unfinished pizza. A builder hands over its product only when it is complete |
| Prototype | Duplicating an existing document | A photocopy is independent of the original. A cloned object can still share its parts with the original if the copy is shallow |

### Structural

| Pattern | Analogy | Where it ends |
| --- | --- | --- |
| Adapter | An international travel plug converter | A plug converter changes the shape, not the voltage. A software adapter often translates data, units and errors too |
| Bridge | Remote controls operating different devices | Most remote controls are made for one device. In a Bridge, both sides are planned together so that each can change alone |
| Composite | Folders containing files and folders | Adding something to a file makes no sense. Operations that fit only one of the two kinds are the weak spot of the pattern |
| Decorator | Adding toppings to coffee | A topping changes the drink. A decorator is a second object around the first, with the same interface. The order can matter, and the identity differs |
| Facade | The reception of a hotel | The reception can keep guests out of the kitchen. A facade makes the usual way simple but does not forbid the direct one |
| Flyweight | Character shapes shared in a document | Printed letters are separate ink. In code, only the shape is shared, while the position stays outside. It works only if nobody changes the shared part |
| Proxy | A security guard controlling access | Everybody sees that the guard is a different person. A proxy looks like the real object, and access control is only one of its uses. Others are lazy loading and remote calls |

### Behavioral

| Pattern | Analogy | Where it ends |
| --- | --- | --- |
| Chain of Responsibility | Approval of employee leave | In a company, somebody decides in the end. In code, a request can leave the chain without any answer |
| Command | Actions of a remote control | A pressed button is gone. A command is an object that can be stored, sent, repeated and, if it knows how, undone |
| Interpreter | Evaluating a mathematical expression | People use context to read a formula. An interpreter knows only the rules of its grammar, and it suits small grammars |
| Iterator | Browsing a playlist | Two listeners disturb each other at one player. Every iterator keeps its own position. Changing the collection on the way is a problem the playlist does not show |
| Mediator | Airport traffic control | Pilots can still look out of the window. Colleagues in the pattern know only the mediator, which can grow until it knows too much |
| Memento | Saving and restoring progress in a game | A saved game is a file that anybody can edit. A memento should be readable only for the object that made it |
| Observer | Channel subscriptions | Subscribers watch whenever they like. Simple observers are called one after another while the sender waits, and a forgotten subscription keeps its object alive |
| State | Traffic lights | A light changes by the clock. In the pattern, the same request has different results depending on the state, and the request itself can cause the change |
| Strategy | Selecting a route | A traveler can change the route halfway. A strategy is usually exchanged between calls, and somebody has to know the difference in order to choose |
| Template Method | Preparing different hot beverages | A cook may skip a step. The template fixes the order, and subclasses fill in the steps. The choice is tied to inheritance |
| Visitor | Inspectors examining buildings | An inspector copes with any new kind of building. In the pattern, a new inspector is cheap and a new kind of building changes every inspector |

Additional patterns (Repository, MVC and others) get their analogies when module 11 is written.
