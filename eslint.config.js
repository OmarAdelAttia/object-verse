import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** The folders of the web app, lowest first. A folder may only import from the ones before it. */
const LAYERS = ['domain', 'i18n', 'services', 'components', 'stores', 'hooks', 'features', 'app'];

/**
 * Keeps files independent of something: each pattern is a `{ group, message }`. Of all blocks that
 * match a file, only the last one counts.
 */
const forbidImports = (files, ...patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns }] },
});

export default defineConfig(
  {
    ignores: [
      '**/dist/',
      '**/node_modules/',
      'coverage/',
      'playwright-report/',
      'test-results/',
      // Programs shown to learners. The test suite compiles and runs them instead.
      'content/code-examples/',
      'docs/',
    ],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      globals: globals.es2025,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      eqeqeq: 'error',
      'no-console': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      // `onClick={() => run(command)}` is clear, and returning the void is harmless.
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { varsIgnorePattern: '^_', argsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    extends: [jsxA11y.configs.strict, reactHooks.configs.flat['recommended-latest']],
    languageOptions: { globals: globals.browser },
    rules: {
      // The router loads pages by throwing redirects and responses from loaders.
      '@typescript-eslint/only-throw-error': 'off',
    },
  },
  ...LAYERS.slice(0, -1).map((layer, index) =>
    forbidImports([`apps/web/src/${layer}/**/*.{ts,tsx}`], {
      group: [
        ...LAYERS.slice(index + 1).map((higher) => `@/${higher}/**`),
        ...(layer === 'features' ? ['@/features/lessons/**', '**/lessons/*/**'] : []),
      ],
      message: `"${layer}" must not depend on a higher layer or on one lesson. See LAYERS in eslint.config.js.`,
    }),
  ),
  forbidImports(
    ['apps/web/src/features/lessons/**/*.{ts,tsx}'],
    {
      group: ['@/app/**', '@/features/lessons/**', '../**'],
      message:
        'A lesson must not depend on another lesson or on the app frame. Move what both need to a folder beside "lessons".',
    },
    {
      // An outline imported here would become a file of its own, which the start page loads too.
      group: ['@content/lessons/*/outline.json'],
      message:
        'Take the outline from outlineOf in @/services/catalog.ts, so that all outlines arrive in one file.',
    },
  ),
  // Teaching logic stays independent of the interface, so that it can be tested and reused.
  forbidImports(['packages/**/*.ts'], {
    group: ['react', 'react-*', 'zustand', 'i18next*', '@/*'],
    message: 'Packages must not depend on the app or its framework.',
  }),
  {
    files: ['packages/simulation-engine/src/**/*.ts'],
    rules: {
      'no-restricted-globals': ['error', 'Date', 'window', 'document', 'setTimeout', 'performance'],
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'The engine must give the same result on every run.',
        },
      ],
    },
  },
  {
    files: [
      'scripts/**/*.ts',
      'apps/web/*.ts',
      '*.config.{js,ts}',
      '**/test/**',
      '**/*.test.{ts,tsx}',
      'tests/**',
    ],
    languageOptions: { globals: globals.node },
    rules: {
      'no-console': 'off',
      // In a test, a missing element should stop the test right there.
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  { files: ['**/*.js'], extends: [tseslint.configs.disableTypeChecked] },
);
