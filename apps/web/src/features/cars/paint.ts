import type { PaintColor } from '@objectverse/simulation-engine';

/** Paint is a property of the object and looks the same in every theme. */
export const PAINT_HEX: Readonly<Record<PaintColor, string>> = {
  red: '#E0483E',
  yellow: '#F2B233',
  green: '#2E9E6B',
  blue: '#2F7DE1',
  purple: '#8257E5',
  white: '#E9EEF5',
};
