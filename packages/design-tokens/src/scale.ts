/** Theme-independent design decisions. Names describe the role, not the value. */
export const SCALE = {
  space: {
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    5: '1.5rem',
    6: '2rem',
    7: '3rem',
    8: '4.5rem',
    9: '7rem',
  },
  /* Drafting tools have crisp corners; only true pills are fully round. */
  radius: { sm: '3px', md: '6px', lg: '10px', full: '999px' },
  text: {
    xs: '0.8125rem',
    sm: '0.9375rem',
    base: '1.0625rem',
    md: '1.1875rem',
    lg: '1.4375rem',
    '2xl': 'clamp(1.75rem, 1.35rem + 1.7vw, 2.5rem)',
    '3xl': 'clamp(2.125rem, 1.2rem + 3.4vw, 3.625rem)',
  },
  leading: { tight: '1.12', snug: '1.35', normal: '1.6', loose: '1.85' },
  weight: { medium: '500', semibold: '600', bold: '700' },
  font: {
    sans: "'IBM Plex Sans Variable', 'IBM Plex Sans Arabic', system-ui, sans-serif",
    mono: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
  },
  duration: { fast: '120ms', base: '220ms', slow: '420ms' },
  ease: { standard: 'cubic-bezier(0.2, 0, 0, 1)' },
} as const;
