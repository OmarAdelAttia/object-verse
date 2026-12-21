import { resolveTheme } from '@objectverse/design-tokens';
import { useLayoutEffect } from 'react';
import { usePreferences } from '@/stores/preferences.ts';
import { useMediaQuery } from './useMediaQuery.ts';
import { useMotionLevel } from './useMotionLevel.ts';

/** Reflects display preferences on `<html>`, where the stylesheets read them. */
export function useDocumentSettings(): void {
  const theme = usePreferences((state) => state.theme);
  const textSize = usePreferences((state) => state.textSize);
  const motion = useMotionLevel();
  const resolvedTheme = resolveTheme(theme, useMediaQuery('(prefers-color-scheme: dark)'));

  useLayoutEffect(() => {
    Object.assign(document.documentElement.dataset, { theme: resolvedTheme, motion, textSize });
  }, [resolvedTheme, motion, textSize]);
}
