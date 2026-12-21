import type { Literal, Statement } from '@objectverse/simulation-engine';
import type { Token } from './tokenizer.ts';

export type ProgrammingLanguageId = 'python' | 'typescript';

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
  readonly tokenize: (line: string) => readonly Token[];
}
