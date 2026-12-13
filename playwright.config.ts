import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3005",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run start -- -p 3005",
    url: "http://127.0.0.1:3005/api/health",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      BETTER_AUTH_URL: "http://127.0.0.1:3005",
      BETTER_AUTH_SECRET:
        process.env.BETTER_AUTH_SECRET ??
        "playwright-e2e-test-secret-key-at-least-32-chars",
    },
  },
});
