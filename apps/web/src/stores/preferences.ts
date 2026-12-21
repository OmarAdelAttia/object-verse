import { isThemePreference, type ThemePreference } from '@objectverse/design-tokens';
import {
  isProgrammingLanguageId,
  type ProgrammingLanguageId,
} from '@objectverse/language-adapters';
import { create } from 'zustand';
import { isAvailableLocale, type AvailableLocale } from '@/i18n/locales.ts';
import { JsonStorage, isRecord, onChangeElsewhere } from '@/services/storage.ts';

export const MOTION_PREFERENCES = ['system', 'full', 'reduced', 'off'] as const;
export type MotionPreference = (typeof MOTION_PREFERENCES)[number];

export const TEXT_SIZES = ['normal', 'large', 'extra-large'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export const EXPLANATION_MODES = ['realLife', 'developer'] as const;
export type ExplanationMode = (typeof EXPLANATION_MODES)[number];

export interface Preferences {
  readonly theme: ThemePreference;
  readonly motion: MotionPreference;
  readonly textSize: TextSize;
  readonly mode: ExplanationMode;
  readonly programmingLanguage: ProgrammingLanguageId;
  /** `null` until the visitor has opened a localized page. */
  readonly locale: AvailableLocale | null;
  /** The lesson that was open last, so that "Lesson" in the header leads back to it. */
  readonly lastLesson: string | null;
}

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'system',
  motion: 'system',
  textSize: 'normal',
  mode: 'realLife',
  programmingLanguage: 'python',
  locale: null,
  lastLesson: null,
};

/** index.html reads this key before React starts. */
export const PREFERENCES_KEY = 'objectverse.preferences';

export function decodePreferences(value: unknown): Preferences {
  if (!isRecord(value)) return DEFAULT_PREFERENCES;
  const { theme, motion, textSize, mode, programmingLanguage, locale, lastLesson } = value;
  const oneOf = <Item>(items: readonly Item[], candidate: unknown, fallback: Item): Item =>
    items.find((item) => item === candidate) ?? fallback;
  return {
    theme: isThemePreference(theme) ? theme : DEFAULT_PREFERENCES.theme,
    motion: oneOf(MOTION_PREFERENCES, motion, DEFAULT_PREFERENCES.motion),
    textSize: oneOf(TEXT_SIZES, textSize, DEFAULT_PREFERENCES.textSize),
    mode: oneOf(EXPLANATION_MODES, mode, DEFAULT_PREFERENCES.mode),
    programmingLanguage: isProgrammingLanguageId(programmingLanguage)
      ? programmingLanguage
      : DEFAULT_PREFERENCES.programmingLanguage,
    locale: isAvailableLocale(locale) ? locale : null,
    lastLesson: typeof lastLesson === 'string' ? lastLesson : null,
  };
}

interface PreferencesStore extends Preferences {
  update: (patch: Partial<Preferences>) => void;
  /** Resets how things look. The language and the kind of explanation are kept. */
  resetDisplay: () => void;
}

const storage = JsonStorage.forBrowser();

export const usePreferences = create<PreferencesStore>()((set) => {
  /** False if the browser refused to store the last change. Then only this tab knows it. */
  let isSaved = true;

  // Writes the changed settings and no others, so that it cannot undo what was chosen in another
  // tab a moment ago.
  const update = (patch: Partial<Preferences>): void => {
    set(patch);
    const stored = decodePreferences(storage.read(PREFERENCES_KEY));
    isSaved = storage.write(PREFERENCES_KEY, { ...stored, ...patch });
  };
  onChangeElsewhere(PREFERENCES_KEY, () => {
    const stored = storage.read(PREFERENCES_KEY);
    if (isSaved && stored !== null) set(decodePreferences(stored));
  });

  const { theme, motion, textSize } = DEFAULT_PREFERENCES;
  return {
    ...decodePreferences(storage.read(PREFERENCES_KEY)),
    update,
    resetDisplay: () => update({ theme, motion, textSize }),
  };
});
