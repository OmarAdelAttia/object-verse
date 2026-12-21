import { getLanguageAdapter, type LanguageAdapter } from '@objectverse/language-adapters';
import { usePreferences } from '@/stores/preferences.ts';

/** The programming language the visitor has chosen. */
export const useLanguageAdapter = (): LanguageAdapter =>
  getLanguageAdapter(usePreferences((state) => state.programmingLanguage));
