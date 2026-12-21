import type { ThemeDefinition } from '../theme.ts';

/** White and indigo. Page, text and accent values come from PROJECT_SPEC.md section 16. */
export const lightTheme = {
  id: 'light',
  colorScheme: 'light',
  colors: {
    bg: '#F8FAFC',
    surface: '#FFFFFF',
    surfaceSunken: '#EEF2F8',
    text: '#0F172A',
    textMuted: '#475569',
    border: '#D8E0EB',
    borderStrong: '#74839A',

    primary: '#4F46E5',
    primaryHover: '#4338CA',
    onPrimary: '#FFFFFF',
    primarySoft: '#ECEEFF',
    secondary: '#0369A1',
    focus: '#4F46E5',

    success: '#166534',
    successSoft: '#E4F6EA',
    warning: '#854D0E',
    warningSoft: '#FDF3D3',
    danger: '#B91C1C',
    dangerSoft: '#FDEBEB',

    blueprint: '#2A2770',
    blueprintGrid: '#3A3888',
    blueprintLine: '#C7D2FE',
    blueprintText: '#EEF1FF',

    stageWall: '#E9EEF7',
    stageFloor: '#D5DEEC',
    stageRoad: '#B9C6DA',
    stageRoadLine: '#FFFFFF',

    codeBg: '#F5F7FC',
    codeText: '#1E293B',
    codeKeyword: '#6D28D9',
    codeConstant: '#A21661',
    codeString: '#0B6B61',
    codeNumber: '#9A3F07',
    codeComment: '#52617A',
    codeType: '#075985',
    codeFunction: '#1D4ED8',
    codeHighlight: '#E0E5FF',
  },
  shadows: {
    floating: '0 4px 12px rgb(15 23 42 / 10%), 0 16px 40px rgb(15 23 42 / 14%)',
  },
} as const satisfies ThemeDefinition;
