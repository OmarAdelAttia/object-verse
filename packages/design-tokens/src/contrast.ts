import type { Hex, ThemeColors } from './theme.ts';

/** Contrast ratio as defined by WCAG 2.2, from 1 (identical) to 21 (black on white). */
export function contrastRatio(first: Hex, second: Hex): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [
    number,
    number,
  ];
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance(color: Hex): number {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new SyntaxError(`Expected #RRGGBB, received ${color}`);
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export interface ContrastRequirement {
  readonly foreground: keyof ThemeColors;
  readonly background: keyof ThemeColors;
  readonly minimum: 3 | 4.5;
}

const require = (
  minimum: 3 | 4.5,
  foregrounds: readonly (keyof ThemeColors)[],
  backgrounds: readonly (keyof ThemeColors)[],
): ContrastRequirement[] =>
  foregrounds.flatMap((foreground) =>
    backgrounds.map((background) => ({ foreground, background, minimum })),
  );

/** Every color combination the interface actually uses. */
export const CONTRAST_REQUIREMENTS: readonly ContrastRequirement[] = [
  ...require(4.5, ['text', 'textMuted'], [
    'bg',
    'surface',
    'surfaceSunken',
    'primarySoft',
    'stageWall',
    'stageFloor',
  ]),
  ...require(4.5, ['primary', 'secondary'], ['bg', 'surface', 'surfaceSunken', 'primarySoft']),
  ...require(4.5, ['onPrimary'], ['primary', 'primaryHover']),
  ...require(4.5, ['success'], ['surface', 'successSoft', 'stageWall']),
  ...require(4.5, ['warning'], ['surface', 'warningSoft', 'stageWall']),
  ...require(4.5, ['danger'], ['surface', 'dangerSoft', 'stageWall']),
  ...require(4.5, ['text'], ['successSoft', 'warningSoft', 'dangerSoft']),
  ...require(4.5, ['blueprintText', 'blueprintLine'], ['blueprint', 'blueprintGrid']),
  ...require(4.5, [
    'codeText',
    'codeKeyword',
    'codeConstant',
    'codeString',
    'codeNumber',
    'codeComment',
    'codeType',
    'codeFunction',
  ], ['codeBg', 'codeHighlight']),
  ...require(3, ['borderStrong', 'focus'], ['bg', 'surface', 'surfaceSunken']),
];

export interface ContrastFailure extends ContrastRequirement {
  readonly ratio: number;
}

export function findContrastFailures(colors: ThemeColors): readonly ContrastFailure[] {
  return CONTRAST_REQUIREMENTS.map((requirement) => ({
    ...requirement,
    ratio: contrastRatio(colors[requirement.foreground], colors[requirement.background]),
  })).filter(({ ratio, minimum }) => ratio < minimum);
}
