import { defineConfig, devices } from '@playwright/test';

// Override with E2E_PORT so parallel worktrees can run e2e at the same time. (Vite also refuses a
// second preview server in the same worktree, so a leftover server fails the run loudly.)
const PORT = Number(process.env.E2E_PORT ?? 4173);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a flaky test fails the run instead of hiding.
  retries: 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // `npm run e2e` builds first, so this always serves the current source.
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/`,
    // Never reuse a server that may be serving another worktree's or an older build.
    reuseExistingServer: false,
  },
});
