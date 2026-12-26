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

/**
 * Replaces every `ByLanguage` in a value by its variant in `language`, at any depth. A text that is
 * shared by all languages passes through `spellShared`, which may spell the code in it for the
 * language, as C# writes `pay` as `Pay`. A variant is written for its language and stays as it is.
 */
export function inLanguage<Value>(
  value: Value,
  language: ProgrammingLanguageId,
  spellShared: (text: string) => string = (text) => text,
): InLanguage<Value> {
  const choose = (item: unknown, isVariant: boolean): unknown => {
    if (typeof item === 'string') return isVariant ? item : spellShared(item);
    if (Array.isArray(item)) return item.map((entry: unknown) => choose(entry, isVariant));
    if (typeof item !== 'object' || item === null) return item;
    if (isByLanguage(item)) return choose(item[language], true);
    return Object.fromEntries(
      Object.entries(item).map(([key, entry]) => [key, choose(entry, isVariant)]),
    );
  };
  return choose(value, false) as InLanguage<Value>;
}
