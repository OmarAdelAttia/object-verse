import {
  getLanguageAdapter,
  type LanguageAdapter,
  type ProgrammingLanguageId,
} from '@objectverse/language-adapters';
import { createContext, use } from 'react';
import { usePreferences } from '@/stores/preferences.ts';

/**
 * The language that a part of the page shows. A lesson provides it, because it shows a newly
 * chosen language only when the code in that language has arrived. Texts and code then change
 * together. Elsewhere the chosen language is shown at once, because nothing has to arrive.
 */
export const ShownLanguageContext = createContext<ProgrammingLanguageId | null>(null);

/** The programming language that the visitor has chosen, as far as the page can show it yet. */
export function useLanguageAdapter(): LanguageAdapter {
  const shown = use(ShownLanguageContext);
  const chosen = usePreferences((state) => state.programmingLanguage);
  return getLanguageAdapter(shown ?? chosen);
}
