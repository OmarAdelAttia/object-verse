import {
  PROGRAMMING_LANGUAGE_IDS,
  type ProgrammingLanguageId,
} from '@objectverse/language-adapters';
import { z } from 'zod';

/**
 * One value for each programming language, for a text that depends on the language (ADR 0022).
 * Everything else is written once and has to be true in every language.
 */
export type ByLanguage<Value> = Readonly<Record<ProgrammingLanguageId, Value>>;

/** Accepts an object with exactly one `item` for each offered programming language. */
export const byLanguage = <Item extends z.ZodType>(item: Item) =>
  z.strictObject(
    Object.fromEntries(PROGRAMMING_LANGUAGE_IDS.map((language) => [language, item])) as Record<
      ProgrammingLanguageId,
      Item
    >,
  );

/** A content value as a page shows it: every `ByLanguage` replaced by the chosen variant. */
export type InLanguage<Value> =
  Value extends ByLanguage<infer Item>
    ? InLanguage<Item>
    : Value extends (infer Item)[]
      ? InLanguage<Item>[]
      : Value extends object
        ? { [Key in keyof Value]: InLanguage<Value[Key]> }
        : Value;

const KEYS = [...PROGRAMMING_LANGUAGE_IDS].sort().join();

/** The schemas allow a `ByLanguage` only where a text may vary, so its keys identify it. */
const isByLanguage = (value: object): value is ByLanguage<unknown> =>
  Object.keys(value).sort().join() === KEYS;

/** Replaces every `ByLanguage` in a value by its variant in `language`, at any depth. */
export function inLanguage<Value>(
  value: Value,
  language: ProgrammingLanguageId,
): InLanguage<Value> {
  const choose = (item: unknown): unknown => {
    if (Array.isArray(item)) return item.map(choose);
    if (typeof item !== 'object' || item === null) return item;
    if (isByLanguage(item)) return choose(item[language]);
    return Object.fromEntries(Object.entries(item).map(([key, entry]) => [key, choose(entry)]));
  };
  return choose(value) as InLanguage<Value>;
}
