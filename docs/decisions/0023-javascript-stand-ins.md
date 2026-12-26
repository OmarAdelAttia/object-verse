# 0023: JavaScript writes what it lacks as comments and conventions, and the tests compare them with the code

Accepted, 2026-12-26.

## Context

JavaScript is the third language that the lessons offer ([0022](0022-programming-languages.md)), and the first that lacks words the lessons teach. It has no interfaces (lessons 4.1 and 6.1), no `protected` (5.1), no `override` and no declared types (6.1), and no compiler that refuses a call before the program runs. Python lacks some of these too, but its lessons write a `Protocol` and type hints, and mypy checks them in CI. JavaScript has nothing of the kind.

The brief says: _"Never assume every language supports every OOP feature. For unsupported concepts, provide the closest idiomatic alternative and explain the differences."_

## Decision

- **Plain ECMAScript 2022 modules, run by Node.js 24.** No compiler and no `// @ts-check`: the learner sees the language as it runs. Modules are always in strict mode, so a write to a property without a setter throws a `TypeError`, as the lessons say.
- **A contract is a comment.** The classes of lessons 4.1 and 6.1 write it in the region `contract`: one line `// Name: …`, then one line for each member, spelled as JavaScript calls it (`water`, `brew()`, `pay(amount)`). The lesson text says that nothing checks it before the program runs. Two short programs write it in one line, `// Bulb, the contract: light(power) says …` in lesson 4.1 and `PaymentMethod` in lesson 6.1. The parity tests read each of these comments and compare it with the interface of the same program in TypeScript, so none can drift from the code.
- **A helper for the subclasses starts with an underscore** (`_speedUp`, `_send`). The lesson texts say that JavaScript has no `protected`, and that the underscore only asks other code not to call the helper.
- **A method that replaces an inherited one carries no mark,** because JavaScript has none. The pictures of lesson 6.1 leave the mark out for JavaScript.
- **A declared type is a JSDoc comment,** `/** @type {BankTransfer} */`. Editors read it, and Node.js ignores it, which the quiz of lesson 6.1 is about.
- **Where TypeScript shows a compiler error, JavaScript shows `// throws TypeError`,** and a program proves it: it runs the line, catches the error and prints its name, and CI compares the printed lines with the manifest. A constructor that forgets `super` prints `ReferenceError`.
- **The switch of languages keeps its three buttons.** They fit in one row down to a width of 320 pixels. With the largest text on a phone they wrap, and each row fills the control. The list of [0022](0022-programming-languages.md) and loading only the code of the chosen language come as one milestone before Java, the fourth language.

## Alternatives

- **A base class whose methods throw,** a common stand-in for an abstract class. It turns the contract of lesson 4.1 into inheritance, which only lesson 5.1 teaches, and the payment methods of lesson 6.1 share no base class on purpose.
- **JSDoc tags for interfaces.** Only an editor or a separate checker reads them, and they would make the contract look like part of the language.
- **`// @ts-check` on the programs.** TypeScript would report errors that JavaScript itself never reports, and the JavaScript lessons would teach TypeScript.
- **Private fields or closures instead of the underscore.** A private field hides the helper from the subclasses too, which is not what `protected` means, and closures are hard to read for a beginner.
- **The list now.** It would come before a fourth language needs it, and lazy loading belongs to the same change.

## Consequences

- A JavaScript learner reads which promises nothing in the language enforces. Lessons 4.1, 5.1 and 6.1 say so where it matters.
- The contracts are comments that no tool runs. A test reads all four, and fails when a member differs from the TypeScript interface of the same program, or when only one of the two programs writes the contract.
- The stand-ins stay unique to JavaScript. Java and C# have interfaces, `protected` and a mark for overriding, and C++ has abstract classes.
- With the largest text on a phone, the switch takes two rows. That ends with the list.
