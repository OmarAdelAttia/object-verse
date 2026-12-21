import type { ThemeDefinition } from '../theme.ts';

/** Navy and purple. Page, text and accent values come from PROJECT_SPEC.md section 16. */
export const darkTheme = {
  id: 'dark',
  colorScheme: 'dark',
  colors: {
    bg: '#080D18',
    surface: '#111827',
    surfaceSunken: '#0B111E',
    text: '#F8FAFC',
    textMuted: '#CBD5E1',
    border: '#253148',
    borderStrong: '#6B7C96',

    primary: '#A5B4FC',
    primaryHover: '#C7D2FE',
    onPrimary: '#1E1B4B',
    primarySoft: '#1E2548',
    secondary: '#38BDF8',
    focus: '#A5B4FC',

    success: '#6EE7A0',
    successSoft: '#10291E',
    warning: '#FBCB4B',
    warningSoft: '#2D250F',
    danger: '#FCA5A5',
    dangerSoft: '#35191E',

    blueprint: '#161B42',
    blueprintGrid: '#232A5A',
    blueprintLine: '#A5B4FC',
    blueprintText: '#E3E8FF',

    stageWall: '#131C30',
    stageFloor: '#1C2740',
    stageRoad: '#2A3754',
    stageRoadLine: '#63769B',

    codeBg: '#0B111E',
    codeText: '#E2E8F0',
    codeKeyword: '#C4B5FD',
    codeConstant: '#F9A8D4',
    codeString: '#5EEAD4',
    codeNumber: '#FCD34D',
    codeComment: '#9AA9BF',
    codeType: '#7DD3FC',
    codeFunction: '#93C5FD',
    codeHighlight: '#222B55',
  },
  shadows: {
    floating: '0 4px 12px rgb(0 0 0 / 45%), 0 16px 40px rgb(0 0 0 / 50%)',
  },
} as const satisfies ThemeDefinition;
