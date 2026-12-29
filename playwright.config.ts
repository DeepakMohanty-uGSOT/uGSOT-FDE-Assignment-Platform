import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT ?? 3210);

// Runs against the production build (`npm run build` first) in installed Chrome.
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  globalTimeout: 180_000,
  expect: { timeout: 15_000 },
  maxFailures: 4,
  fullyParallel: true,
  workers: 4,
  reporter: "list",
  use: {
    actionTimeout: 10_000,
    baseURL: `http://localhost:${port}`,
    channel: "chrome",
    // Stands in for the real site's address, which is not a local one.
    launchOptions: { args: ["--host-resolver-rules=MAP fde.test 127.0.0.1"] },
    viewport: { width: 1366, height: 768 },
    // Skips the party poppers, which are slow to draw without a graphics card. They have their own test.
    contextOptions: { reducedMotion: "reduce" },
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
