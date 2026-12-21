# Scoring rubrics

Eight rubrics for the ideas that decide whether somebody understands OOP. Use them for oral questions, for open answers and for the [student research](../research/plan.md).

**State:** Draft, written without pilot data. The example answers are invented for illustration. They are not answers of real learners.

## The scale

| Score | Meaning                                      |
| ----- | -------------------------------------------- |
| 0     | No answer, or an answer about something else |
| 1     | An answer that rests on a misconception      |
| 2     | Correct for the example from the lesson      |
| 3     | Correct for a **new** example, with a reason |

Score what was said, not how well it was said. Technical terms are never required, because a correct explanation in everyday words is worth the same. If an answer fits two levels, choose the lower one and note why.

**Level 3 is the goal.** A learner who reaches level 2 has followed the lesson. Only the new example shows that the idea has moved.

## 1. Class versus object

**Ask:** "A bakery has one recipe for a cake and bakes twelve cakes. What is the class here, and what are the objects?"

| Score | Description | Example answer |
| --- | --- | --- |
| 1 | Takes the class for a container or for a special object | "The class is the box with the twelve cakes." |
| 2 | Maps blueprint and cars correctly, not the new example | "Like the blueprint and the cars, but I am not sure about the cake." |
| 3 | Maps the new example and says that the class exists without objects | "The recipe is the class. It is still there if nobody bakes today." |

**Common misconceptions:** The class is a collection of its objects. An object is a copy of the class. A class can have only one object.

## 2. Object identity

**Ask:** "Two bank notes have the same value and look the same. Are they one note? What would make you sure?"

| Score | Description | Example answer |
| --- | --- | --- |
| 1 | Decides identity by equal properties, or by the name of a variable | "They are the same, because nothing is different." |
| 2 | Keeps two identical cars apart | "Car A and Car B were two cars, although they looked alike." |
| 3 | Separates equality from identity in the new example and says how to test it | "Two notes with equal value. If I write on one, the other stays clean." |

**Common misconceptions:** Equal state means one object. The name of the variable is the identity. Changing an object gives it a new identity.

## 3. Independent object state

**Ask:** "Two identical alarm clocks come out of one box. You set one to seven o'clock. What does the other one show, and why?"

| Score | Description | Example answer |
| --- | --- | --- |
| 1 | Expects the change to reach both, or cannot decide | "Both change, because they come from the same factory." |
| 2 | Correct for the cars | "The other car stayed off." |
| 3 | Correct prediction with the reason that each object has its own state | "It shows the old time. Every clock keeps its own." |

This is the core idea of lesson 2.1. The usability plan uses this rubric for its second target.

**Common misconceptions:** Objects of one class are connected. Changing an object changes the class.

## 4. References and aliasing

**Ask:** "You share a link to one online document with a friend and save the link twice in your bookmarks. Your friend edits the document. What do you see through each bookmark?"

| Score | Description | Example answer |
| --- | --- | --- |
| 1 | Thinks that a second name makes a second object | "The second bookmark still has the old text." |
| 2 | Explains "Work phone" as another name for Phone A | "Both contacts ring the same phone." |
| 3 | Explains the new example and tells it from a copy | "Both show the edit, because it is one document. A downloaded copy would not change." |

**Common misconceptions:** Assignment copies the object. An object can have only one name.

## 5. Encapsulation

**Ask:** "A thermostat must never be set above 30 degrees. How would you design it so that nobody can break that rule by accident?"

| Score | Description | Example answer |
| --- | --- | --- |
| 1 | Equates encapsulation with making everything private, or with getters and setters | "I make the temperature private and add a setter." |
| 2 | Explains why the ATM checks every withdrawal | "The machine checks first, and I cannot touch the balance." |
| 3 | Names the rule and puts it inside the operation that changes the state | "Only the thermostat changes its value, and its method refuses 31." |

**Common misconceptions:** Encapsulation is the same as security. A getter and a setter for every field are enough.

## 6. Inheritance

**Ask:** "A music app has songs and podcasts. Both can be played. Podcasts also have chapters. Would you use inheritance, and what would each class contain?"

| Score | Description | Example answer |
| --- | --- | --- |
| 1 | Uses inheritance only to save typing, or turns the direction around | "Song inherits from Podcast, because a podcast can do more." |
| 2 | Explains car, truck and vehicle | "Both are vehicles, so starting is written once." |
| 3 | Places shared and special behavior correctly and checks whether "is a" holds | "Both are things that play. Chapters belong only to the podcast." |

**Common misconceptions:** The child object contains a separate parent object. Private members are not there in the child. Inheritance is the normal way to reuse code.

## 7. Polymorphism

**Ask:** "A program sends 'draw yourself' to a list of shapes. Somebody adds a triangle next month. What has to change in the loop that draws the list?"

| Score | Description | Example answer |
| --- | --- | --- |
| 1 | Expects a condition for every kind of object | "You add another `if` for the triangle." |
| 2 | Explains the checkout with several payment methods | "Every payment has its own `pay`." |
| 3 | Says that the loop stays, and that the object decides which code runs | "Nothing. The triangle brings its own drawing code." |

**Common misconceptions:** Polymorphism is the same as overloading. The type of the variable decides which overridden method runs.

## 8. Abstraction

**Ask:** "What does a passenger need to know about a taxi, and what not? What happens if the taxi becomes electric?"

| Score | Description | Example answer |
| --- | --- | --- |
| 1 | Understands abstraction as "leaving things vague" or as hiding data | "You do not say much about the taxi." |
| 2 | Explains the button of the coffee machine | "I press the button and need no idea of the pump." |
| 3 | Separates the promise from the inside and says why the inside may change | "I need the destination and the price. The motor can change, and I notice nothing." |

**Common misconceptions:** Abstraction is the same as encapsulation. More abstraction is always better.

## Using the scores

- Ask the same question before and after a lesson only if some time lies between. Otherwise use a second new example after the lesson.
- Report how many learners reached each level. Do not calculate averages from a handful of people.
- Two people score the same answers independently before the results are used in a report. They discuss every difference and improve the wording of the rubric.
- Keep learning results separate from engagement. Time on the page, streaks and clicks say nothing about understanding.

## Research on these misconceptions

Two papers deal with misconceptions about objects and with grading beginners. Their bibliographic data was confirmed with Crossref on 2026-12-20. **The papers have not been read yet**, and nothing above is derived from them. An academic reviewer should compare the lists of misconceptions with them.

- Simon Holland, Robert Griffiths, Mark Woodman: _Avoiding object misconceptions_. SIGCSE 1997, pages 131–134. [doi:10.1145/268084.268132](https://doi.org/10.1145/268084.268132)
- Kate Sanders, Lynda Thomas: _Checklists for grading object-oriented CS1 programs_. ITiCSE 2007, pages 166–170. [doi:10.1145/1268784.1268834](https://doi.org/10.1145/1268784.1268834)
