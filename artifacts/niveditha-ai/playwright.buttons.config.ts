import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Deliberately independent of the signed-in analytics suite and its Clerk setup.
if (!process.env.E2E_BASE_URL) {
  throw new Error("Set E2E_BASE_URL to the running development preview URL.");
}

export default defineConfig({
  testDir: "./visual",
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
      testMatch: "buttons.spec.ts",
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
    { name: "firefox", testMatch: "buttons.spec.ts", use: { browserName: "firefox" } },
    { name: "webkit", testMatch: "buttons.spec.ts", use: { browserName: "webkit" } },
    {
      name: "chromium-mobile",
      testMatch: "buttons.mobile.spec.ts",
      use: {
        ...devices["Pixel 7"],
        // CSS-pixel reference images, like the desktop suite. This is emulation,
        // not a claim about a physical device's display or released browser.
        deviceScaleFactor: 1,
        launchOptions: {
          executablePath: process.env.E2E_CHROMIUM_PATH
            || (existsSync("/repl/tools/bin/chromium") ? "/repl/tools/bin/chromium" : undefined),
        },
      },
    },
    {
      name: "webkit-mobile",
      testMatch: "buttons.mobile.spec.ts",
      use: { ...devices["iPhone 13"], deviceScaleFactor: 1 },
    },
  ],
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.005,
    },
  },
});
