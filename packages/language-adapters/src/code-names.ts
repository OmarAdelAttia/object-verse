import { camelCase } from './javascript.ts';
import type { LanguageAdapter } from './language-adapter.ts';

/**
 * The names that the texts of a lesson write as code and that languages spell apart. A text is
 * written once for all languages (ADR 0022) and spells such a name as TypeScript does, as in
 * `payment.pay(bill)`. C# writes `payment.Pay(bill)`, so the page spells the name for the chosen
 * language. Every other word of the code stays as it is: names of classes and of objects are the
 * same in every language that the lessons offer.
 */
export interface CodeNames {
  /** Neutral names of methods, fields, properties and functions of the program, such as `pay`. */
  readonly members: readonly string[];
  /** Interfaces as a lesson names them, such as `PaymentMethod`. */
  readonly interfaces: readonly string[];
}

export const NO_CODE_NAMES: CodeNames = { members: [], interfaces: [] };

const WORD = /[A-Za-z_]\w*/g;

/**
 * Writes a piece of code from a text with the names of `names` as `adapter` spells them, so that
 * `payment.pay(bill)` reads `payment.Pay(bill)` in C#. The word `super`, with which the code of most
 * languages reaches the base class, reads as the language writes it, `base` in C#. A word in a
 * string stays as it is.
 */
export function spellCode(code: string, adapter: LanguageAdapter, names: CodeNames): string {
  const spelled = new Map<string, string>([
    ['super', adapter.syntax.superWord],
    ...names.members.map((name): [string, string] => [camelCase(name), adapter.member(name)]),
    ...names.interfaces.map((name): [string, string] => [name, adapter.interfaceName(name)]),
  ]);
  // A string between double quotes is a value, such as `"beep"`, and never a name.
  return code
    .split(/("[^"]*")/)
    .map((part) =>
      part.startsWith('"') ? part : part.replace(WORD, (word) => spelled.get(word) ?? word),
    )
    .join('');
}

/** Spells the code between backticks in a text that all languages share, as `spellCode` does. */
export const spellCodeInText = (text: string, adapter: LanguageAdapter, names: CodeNames): string =>
  text.replace(/`([^`]+)`/g, (_span, code: string) => `\`${spellCode(code, adapter, names)}\``);
