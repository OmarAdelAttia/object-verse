import type { Literal, Statement } from '@objectverse/simulation-engine';
import type { Token } from './tokenizer.ts';

export type ProgrammingLanguageId = 'python' | 'typescript' | 'javascript' | 'java' | 'csharp';

/**
 * Expresses simulation concepts in one programming language (the Adapter pattern).
 *
 * A simulation speaks of a method named `switch-off`. An adapter knows that calling it reads
 * `car_a.switch_off()` in Python and `carA.switchOff();` in TypeScript or Java. It knows the conventions of
 * its language and nothing about cars, so lessons and languages can be added independently.
 */
export interface LanguageAdapter {
  readonly id: ProgrammingLanguageId;
  readonly displayName: string;
  /** Turns a neutral name such as `phone-a` into the name of a variable in the language's convention. */
  readonly identifier: (name: string) => string;
  /**
   * Turns a neutral name such as `switch-off` into the name of a method, a field or a property that
   * code reaches through an object, or of a function of the program: `switch_off` in Python,
   * `switchOff` in TypeScript and Java, which spell members as they spell variables, and `SwitchOff`
   * in C#, which writes its methods and properties with a capital letter.
   */
  readonly member: (name: string) => string;
  /**
   * A field or a method that only its own class uses, from its neutral name: `_cargo` in Python and
   * `#cargo` in TypeScript. Java spells such a name as any other and declares it `private`, so it
   * says so: `private cargo`. The kind matters to a language that spells private fields apart, as C#
   * does: `private _cargo` for a field, `private Pierce` for a method.
   */
  readonly privateMember: (name: string, kind: MemberKind) => string;
  /**
   * The name of an interface that a lesson calls `CoffeeMachine`, as the language's convention writes
   * it: `ICoffeeMachine` in C#.
   */
  readonly interfaceName: (name: string) => string;
  readonly literal: (value: Literal) => string;
  readonly write: (statement: Statement) => string;
  readonly syntax: LanguageSyntax;
  readonly tokenize: (line: string) => readonly Token[];
}

/** What a member of a class is, for a language that spells the kinds apart. */
export type MemberKind = 'field' | 'method';

/** A kind of value that a parameter takes, named neutrally, because each language names it. */
export type ValueKind = 'whole number';

/** A parameter of a constructor or a method, such as the wheels of a vehicle. */
export interface Parameter {
  readonly name: string;
  readonly kind: ValueKind;
}

/**
 * How a language spells the pieces of code that the pictures of the lessons show besides whole
 * statements, such as the first line of a class. A picture asks for a piece and never for the
 * language, so a new language needs no change in any lesson. The arguments are written in the
 * language already: identifiers, types and the arguments of a call.
 */
export interface LanguageSyntax {
  /** What ends a statement: `;`, or nothing in Python. */
  readonly statementEnd: string;
  /** What a name refers to when it refers to no object: `None` in Python, `null` in TypeScript. */
  readonly nothing: string;
  /** The expression that makes an object: `Room("Hall")` in Python, `new Room("Hall")` in TypeScript. */
  readonly construct: (type: string, args: string) => string;
  /**
   * A name that the program declares once: `own = …` in Python, `const own = …` in TypeScript, and
   * `Document own = …` in Java, which names the type of the name. C# writes `var` where the new
   * object shows the type, as in `var own = new Document(…)`.
   */
  readonly declare: (name: string, type: string, value: string) => string;
  /** A name with the type of what it refers to: `library: Library`, or `Library library` in Java. */
  readonly typedName: (name: string, type: string) => string;
  /** The first line of a class: `class Truck(Vehicle):` in Python, `class Truck extends Vehicle {`. */
  readonly classHeader: (type: string, base: string | null) => string;
  /**
   * How a class names the class that it extends: `Truck(Vehicle)` in Python, `extends Vehicle` in
   * TypeScript, and `Truck extends Vehicle` in Java, which writes the type before a name.
   */
  readonly extendsClause: (type: string, base: string) => string;
  /**
   * The constructor of a class and its parameters: `__init__(self, wheels)` in Python,
   * `constructor(wheels)` in TypeScript, and `Vehicle(int wheels)` in Java, which names the class.
   */
  readonly constructorHeader: (type: string, parameters: readonly Parameter[]) => string;
  /** Hands values to the constructor of the base class: `super().__init__(4)` in Python, `super(4)`. */
  readonly superCall: (args: string) => string;
  /** The word with which a subclass reaches the methods of its base class: `super`, or `base` in C#. */
  readonly superWord: string;
  /** A method that replaces one of its base class: `override pay(amount)` in TypeScript. */
  readonly overriding: (signature: string) => string;
  /**
   * A method that a class below may replace: `virtual Pay(amount)` in C#, which replaces only such
   * a method. In the other languages a class below can replace any method, so they write it as it is.
   */
  readonly overridable: (signature: string) => string;
  /** Adds an item at the end of a list: `playlist.append(…)` in Python, `playlist.push(…)`. */
  readonly append: (list: string, item: string) => string;
}
