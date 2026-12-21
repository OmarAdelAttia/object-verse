import { defineConfig } from 'vitest/config';

/** Share of lines, branches, functions and statements that the tests have to run. */
const atLeast = (percent: number) => ({
  lines: percent,
  branches: percent,
  functions: percent,
  statements: percent,
});

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'packages',
          environment: 'node',
          include: ['packages/*/test/**/*.test.ts'],
        },
      },
      {
        extends: './apps/web/vite.config.ts',
        test: {
          name: 'web',
          environment: 'jsdom',
          include: ['apps/web/test/**/*.test.{ts,tsx}'],
          setupFiles: ['./apps/web/test/setup.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['packages/*/src/**/*.ts', 'apps/web/src/**/*.{ts,tsx}'],
      // Starts the app in a real browser, which is what the end-to-end tests do.
      exclude: ['apps/web/src/main.tsx'],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: {
        'packages/*/src/**': atLeast(90),
        'apps/web/src/components/**': atLeast(85),
        'apps/web/src/**': atLeast(80),
      },
    },
  },
});
