// playwright.config.js — Playwright test runner configuration.
//
// The app must be running on localhost:8081 before executing the tests
// (start with: cd app/new-wasa && go run ./cmd/webapi & cd webui && npm run dev -- --port 8081).
//
// Test suites (in tests/playwright/):
//   auth.spec.js          — login flow (TC-PW-01 … TC-PW-05)
//   navigation.spec.js    — navbar, routing, logout (TC-PW-06 … TC-PW-10)
//   form-validation.spec.js — input constraints (TC-PW-11 … TC-PW-15)
//   compatibility.spec.js — viewport / responsive rendering (TC-PW-VP-*, TC-PW-16, TC-PW-17)
//
// Run all: npm run test:playwright
// Run a specific suite: npm run test:playwright:auth
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/playwright',   // directory scanned for *.spec.js files
  fullyParallel: false,            // run tests sequentially to avoid conflicts on the shared server
  workers: 1,                      // one worker at a time — prevents Vite cold-start overload from concurrent browsers
  retries: 1,                      // retry a failed test once before marking it as failed
  timeout: 30000,                  // per-test timeout in milliseconds
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }], // generates HTML report in playwright-report/
    ['list'],                                                         // prints a line per test in the terminal
  ],
  use: {
    baseURL: 'http://localhost:8081', // frontend dev server URL (Vite proxies /api to the Go backend)
    headless: true,                   // run browsers without a visible window (CI-friendly)
    screenshot: 'only-on-failure',    // save screenshot automatically when a test fails
    video: 'retain-on-failure',       // record video only for failing tests
    trace: 'retain-on-failure',       // save Playwright trace (timeline + network) only for failures
  },
  // Cross-browser projects — each suite runs in all three engines
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
