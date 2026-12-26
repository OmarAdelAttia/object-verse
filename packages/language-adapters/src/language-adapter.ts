import type { Literal, Statement } from '@objectverse/simulation-engine';
import type { Token } from './tokenizer.ts';

export type ProgrammingLanguageId = 'python' | 'typescript' | 'javascript';

/**
 * Expresses simulation concepts in one programming language (the Adapter pattern).
 *
 * A simulation speaks of a method named `switch-off`. An adapter knows that calling it reads
 * `car_a.switch_off()` in Python and `carA.switchOff();` in TypeScript. It knows the conventions of
 * its language and nothing about cars, so lessons and languages can be added independently.
 */
export interface LanguageAdapter {
  readonly id: ProgrammingLanguageId;
  readonly displayName: string;
  /** Turns a neutral name such as `phone-a` into an identifier in the language's convention. */
  readonly identifier: (name: string) => string;
  readonly literal: (value: Literal) => string;
  readonly write: (statement: Statement) => string;
  readonly syntax: LanguageSyntax;
  readonly tokenize: (line: string) => readonly Token[];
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
  /** A field or method that only its own class uses: `_balance` in Python, `#balance` in TypeScript. */
  readonly privateMember: (identifier: string) => string;
  /** The expression that makes an object: `Room("Hall")` in Python, `new Room("Hall")` in TypeScript. */
  readonly construct: (type: string, args: string) => string;
  /** A name that the program declares once: `own = …` in Python, `const own = …` in TypeScript. */
  readonly declare: (name: string, value: string) => string;
  /** The first line of a class: `class Truck(Vehicle):` in Python, `class Truck extends Vehicle {`. */
  readonly classHeader: (type: string, base: string | null) => string;
  /** How a class names the class that it extends: `Truck(Vehicle)` in Python, `extends Vehicle`. */
  readonly extendsClause: (type: string, base: string) => string;
  /** The constructor and its parameters: `__init__(self, wheels)` in Python, `constructor(wheels)`. */
  readonly constructorHeader: (parameters: string) => string;
  /** Hands values to the constructor of the base class: `super().__init__(4)` in Python, `super(4)`. */
  readonly superCall: (args: string) => string;
  /** A method that replaces one of its base class: `override pay(amount)` in TypeScript. */
  readonly overriding: (signature: string) => string;
  /** Adds an item at the end of a list: `playlist.append(…)` in Python, `playlist.push(…)`. */
  readonly append: (list: string, item: string) => string;
}
