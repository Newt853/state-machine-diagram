import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  timeout: 20000,
  expect: { timeout: 3500 },
  outputDir: "node_modules/.cache/smel-playwright",
  use: {
    baseURL: "http://127.0.0.1:4186",
    channel:
      process.env.SMEL_BROWSER ||
      (process.platform === "win32" ? "chrome" : undefined),
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4186 --strictPort",
    url: "http://127.0.0.1:4186",
  },
});
