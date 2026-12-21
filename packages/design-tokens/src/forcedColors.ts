import type { ThemeColors } from './theme.ts';

/** Colors that the reader chose in the operating system, for example in Windows high contrast. */
type SystemColor = 'Canvas' | 'CanvasText' | 'Highlight';

const PAPER = 'Canvas';
const INK = 'CanvasText';

/**
 * In forced colors mode a browser replaces every color except system colors. Giving each role a
 * system color keeps the difference between filled and hollow, such as a full and an empty tank.
 * Ink on paper is the one pair that is legible in every system theme.
 */
export const FORCED_COLORS: Readonly<Record<keyof ThemeColors, SystemColor>> = {
  bg: PAPER,
  surface: PAPER,
  surfaceSunken: PAPER,
  text: INK,
  textMuted: INK,
  border: INK,
  borderStrong: INK,
  primary: INK,
  primaryHover: INK,
  onPrimary: PAPER,
  primarySoft: PAPER,
  secondary: INK,
  focus: 'Highlight',
  success: INK,
  successSoft: PAPER,
  warning: INK,
  warningSoft: PAPER,
  danger: INK,
  dangerSoft: PAPER,
  blueprint: PAPER,
  blueprintGrid: PAPER,
  blueprintLine: INK,
  blueprintText: INK,
  stageWall: PAPER,
  stageFloor: PAPER,
  stageRoad: PAPER,
  stageRoadLine: INK,
  codeBg: PAPER,
  codeText: INK,
  codeKeyword: INK,
  codeConstant: INK,
  codeString: INK,
  codeNumber: INK,
  codeComment: INK,
  codeType: INK,
  codeFunction: INK,
  codeHighlight: PAPER,
};
