import { LOCALES } from './locales.ts';
import { useLocale } from './useLocale.ts';

/**
 * Keeps a piece of text that runs from left to right in one piece inside text that runs from right
 * to left: a number such as `-30`, whose sign would otherwise move, or a name such as `C#`, whose
 * `#` would otherwise stand before the `C`.
 */
export const isolate = (text: string): string => `\u2066${text}\u2069`;
const asIs = (text: string): string => text;

/**
 * Isolates a piece of text that runs from left to right where the page runs from right to left.
 * Left to right needs no marks, and without them a search in the page finds the text as it is.
 */
export function useLeftToRight(): (text: string) => string {
  return LOCALES[useLocale()].direction === 'rtl' ? isolate : asIs;
}
