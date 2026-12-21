import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CONTRAST_REQUIREMENTS,
  FORCED_COLORS,
  THEMES,
  contrastRatio,
  findContrastFailures,
  isThemePreference,
  renderTokensCss,
  resolveTheme,
} from '../src/index.ts';

describe('contrast', () => {
  it('matches the reference values in WCAG', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
    expect(contrastRatio('#123456', '#123456')).toBe(1);
  });

  it('refuses colors it cannot measure', () => {
    expect(() => contrastRatio('#FFF', '#000000')).toThrow(SyntaxError);
  });

  it.each(THEMES.map((theme) => [theme.id, theme] as const))(
    'meets every requirement in the %s theme',
    (_id, theme) => {
      const failures = findContrastFailures(theme.colors).map(
        ({ foreground, background, ratio, minimum }) =>
          `${foreground} on ${background}: ${ratio.toFixed(2)} (needs ${minimum})`,
      );
      expect(failures).toEqual([]);
    },
  );
});

it('keeps every foreground apart from its background in forced colors mode', () => {
  const merged = CONTRAST_REQUIREMENTS.filter(
    ({ foreground, background }) => FORCED_COLORS[foreground] === FORCED_COLORS[background],
  );
  expect(merged).toEqual([]);
});

describe('choosing a theme', () => {
  it('follows the system only when asked to', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('recognises valid preferences', () => {
    expect(['system', 'light', 'dark'].every(isThemePreference)).toBe(true);
    expect(['sepia', '', null, 1].some(isThemePreference)).toBe(false);
  });
});

it('keeps the generated stylesheet up to date', () => {
  const path = resolve(import.meta.dirname, '../../../apps/web/src/styles/tokens.generated.css');
  expect(readFileSync(path, 'utf8'), 'run `pnpm tokens:build`').toBe(renderTokensCss());
});
