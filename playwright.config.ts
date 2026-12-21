import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: [[isCI ? 'github' : 'list'], ['html', { open: 'never' }]],
  // Each operating system and kind of processor draws text and edges a little differently, so each
  // has its own reference images. Linux on arm64 is the one that CI compares against.
  snapshotPathTemplate: `{testDir}/baselines/{platform}-${process.arch}/{arg}{ext}`,
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  webServer: {
    // Always a fresh production build, served with the headers that a real host should send.
    command: 'pnpm build && pnpm preview --strictPort',
    port: 4173,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'chromium', testDir: 'tests/e2e', use: devices['Desktop Chrome'] },
    { name: 'firefox', testDir: 'tests/e2e', use: devices['Desktop Firefox'] },
    { name: 'webkit', testDir: 'tests/e2e', use: devices['Desktop Safari'] },
    { name: 'budget', testDir: 'tests/budget', use: devices['Desktop Chrome'] },
    { name: 'visual', testDir: 'tests/visual', use: devices['Desktop Chrome'] },
  ],
});
