import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Deliberately independent of the signed-in analytics suite and its Clerk setup.
if (!process.env.E2E_BASE_URL) {
  throw new Error("Set E2E_BASE_URL to the running development preview URL.");
}

export default defineConfig({
  testDir: "./visual",
  testMatch: "buttons.spec.ts",
  // Never compare paint/font rasterization across engines or operating systems.
  snapshotPathTemplate: "{testDir}/snapshots/{projectName}/{platform}/{arg}{ext}",
  // Missing baselines must fail, not silently become accepted reference images.
  // Intentional creation still requires an explicit --update-snapshots.
  updateSnapshots: "none",
  outputDir: "../../generated-artifacts/button-visual",
  reporter: "list",
  workers: 1,
  retries: 0,
  use: {
    baseURL: process.env.E2E_BASE_URL.replace(/\/?$/, "/"),
    viewport: { width: 1000, height: 1100 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "en-US",
    serviceWorkers: "block",
    trace: "off",
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: {
          executablePath: process.env.E2E_CHROMIUM_PATH
            || (existsSync("/repl/tools/bin/chromium") ? "/repl/tools/bin/chromium" : undefined),
        },
      },
    },
    // Use matching Playwright browsers with their normal native-host validation.
    // Never inherit the workspace's Chromium executable for these projects.
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.005,
    },
  },
});
