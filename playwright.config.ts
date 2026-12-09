import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const CI = Boolean(process.env.CI);

/**
 * End-to-end tests against the production build (`pnpm test:e2e` builds
 * first). Set PLAYWRIGHT_CHANNEL=chrome to use an installed Chrome instead
 * of downloading Playwright's Chromium.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  // GitHub's runners have few cores; the scroll tests are timing-sensitive.
  workers: CI ? 2 : undefined,
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        channel: process.env.PLAYWRIGHT_CHANNEL,
        // Software WebGL, so the can roll also runs on GPU-less CI machines.
        launchOptions: {
          args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"],
        },
      },
    },
  ],
  webServer: {
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !CI,
    timeout: 120_000,
  },
});
