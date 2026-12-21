export type Hex = `#${string}`;

/** Every color role a theme has to define. A theme that misses one does not compile. */
export interface ThemeColors {
  /* Page */
  readonly bg: Hex;
  readonly surface: Hex;
  readonly surfaceSunken: Hex;
  readonly text: Hex;
  readonly textMuted: Hex;
  readonly border: Hex;
  /** Boundaries of controls. Needs 3:1 against surfaces (WCAG 1.4.11). */
  readonly borderStrong: Hex;

  /* Interaction */
  readonly primary: Hex;
  readonly primaryHover: Hex;
  readonly onPrimary: Hex;
  readonly primarySoft: Hex;
  readonly secondary: Hex;
  readonly focus: Hex;

  /* Feedback */
  readonly success: Hex;
  readonly successSoft: Hex;
  readonly warning: Hex;
  readonly warningSoft: Hex;
  readonly danger: Hex;
  readonly dangerSoft: Hex;

  /* Drawn things: the class. */
  readonly blueprint: Hex;
  readonly blueprintGrid: Hex;
  readonly blueprintLine: Hex;
  readonly blueprintText: Hex;

  /* Built things: the objects. */
  readonly stageWall: Hex;
  readonly stageFloor: Hex;
  readonly stageRoad: Hex;
  readonly stageRoadLine: Hex;

  /* Source code */
  readonly codeBg: Hex;
  readonly codeText: Hex;
  readonly codeKeyword: Hex;
  readonly codeConstant: Hex;
  readonly codeString: Hex;
  readonly codeNumber: Hex;
  readonly codeComment: Hex;
  readonly codeType: Hex;
  readonly codeFunction: Hex;
  readonly codeHighlight: Hex;
}

export interface ThemeDefinition {
  readonly id: string;
  readonly colorScheme: 'light' | 'dark';
  readonly colors: ThemeColors;
  readonly shadows: { readonly floating: string };
}
