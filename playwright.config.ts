import { defineConfig, devices } from '@playwright/test';

// Override with E2E_PORT so parallel worktrees can run e2e at the same time. If the port is
// already taken, for example by a leftover server, the run fails loudly: Playwright refuses to
// start a server on a port in use (`reuseExistingServer: false`) and `--strictPort` stops Vite
// from moving to another port.
function e2ePort(value = '4173'): number {
  const port = Number(value);
  if (!/^\d+$/.test(value) || port < 1 || port > 65535) {
    throw new Error(`E2E_PORT must be a port number from 1 to 65535, got ${JSON.stringify(value)}`);
  }
  return port;
}
const PORT = e2ePort(process.env.E2E_PORT || undefined);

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
