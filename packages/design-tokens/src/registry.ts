import { darkTheme } from './themes/dark.ts';
import { lightTheme } from './themes/light.ts';

/**
 * Adding a theme takes one definition file and one line here. The type of `ThemeColors`
 * guarantees it is complete and the contrast tests pick it up automatically.
 */
export const THEMES = [lightTheme, darkTheme] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export type ThemePreference = ThemeId | 'system';

export const THEME_PREFERENCES: readonly ThemePreference[] = [
  'system',
  ...THEMES.map(({ id }) => id),
];

export const isThemePreference = (value: unknown): value is ThemePreference =>
  THEME_PREFERENCES.some((preference) => preference === value);

export const resolveTheme = (preference: ThemePreference, systemPrefersDark: boolean): ThemeId => {
  if (preference !== 'system') return preference;
  return systemPrefersDark ? 'dark' : 'light';
};
