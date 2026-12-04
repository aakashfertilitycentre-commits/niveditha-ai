import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { amber, cases } from "./buttons.cases";
import { renderedContrast } from "./rendered-contrast";

test.beforeEach(async ({ page }) => {
  const origin = new URL(test.info().project.use.baseURL!).origin;
  // No external font/image loading, sign-in, API calls, or app data.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.origin === origin && !url.pathname.startsWith("/api/")
      ? route.continue()
      : route.abort();
  });
  await page.goto("visual/buttons.html");
  await expect(page.locator("[data-case]")).toHaveCount(cases.length);
  await page.evaluate(() => document.fonts.ready);
});

test("baseline belongs to the selected browser engine", async ({ browserName }, testInfo) => {
  expect(testInfo.project.name).toBe(browserName);
  expect(testInfo.snapshotPath("engine.png")).toContain(
    `/snapshots/${browserName}/${process.platform}/`,
  );
});

test("fixture tracks the real dashboard and shell caller classes", async () => {
  const dashboard = readFileSync(new URL("../src/pages/dashboard.tsx", import.meta.url), "utf8");
  const shell = readFileSync(new URL("../src/components/shell.tsx", import.meta.url), "utf8");
  expect(dashboard).toContain(`className="${amber}"`);
  expect(shell).toContain(`className="${cases.find((item) => item.native)!.className}"`);
});

for (const { id, native } of cases) {
  test(`${id}: readable paint, hover, disabled and keyboard focus`, async ({ page }) => {
    const row = page.locator(`[data-case="${id}"]`);
    const enabled = row.locator("button").first();
    const disabled = row.locator("button").last();
    await row.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await expect(enabled).toBeEnabled();
    await expect(disabled).toBeDisabled();
    if (id.startsWith("amber") || id.startsWith("cream")) {
      const background = id.startsWith("amber") ? "rgb(216, 154, 61)" : "rgb(251, 245, 238)";
      await expect(enabled).toHaveCSS("background-color", background);
      await expect(disabled).toHaveCSS("background-color", background);
      await expect(enabled).toHaveCSS("color", "rgb(74, 42, 31)");
    }
    expect(await renderedContrast(enabled), `${id} resting contrast`).toBeGreaterThanOrEqual(4.5);
    await expect(row).toHaveScreenshot(`${id}-rest.png`);

    if (!native) {
      await expect(disabled).toHaveCSS("opacity", "0.5");
      await expect(disabled).toHaveCSS("pointer-events", "none");
      // Disabled controls are WCAG contrast-exempt, but their actual faded
      // presentation is snapshotted and must not acquire a hover treatment.
      const beforeHover = await disabled.screenshot();
      const bounds = (await disabled.boundingBox())!;
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      expect(await disabled.screenshot()).toEqual(beforeHover);
    }

    await enabled.hover();
    expect(await renderedContrast(enabled), `${id} hover contrast`).toBeGreaterThanOrEqual(4.5);
    await expect(row).toHaveScreenshot(`${id}-hover.png`);
    if (id.startsWith("amber") || id.startsWith("cream")) {
      await expect(enabled).toHaveCSS("background-color", "rgb(243, 211, 179)");
    }
    if (id === "link") await expect(enabled).toHaveCSS("text-decoration-line", "underline");

    await page.mouse.move(0, 0);
    // Real keyboard traversal, never locator.focus() or forced pseudo-classes.
    await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
    for (let step = 0; step <= cases.length * 2; step++) {
      await page.keyboard.press("Tab");
      if (await enabled.evaluate((element) => element === document.activeElement)) break;
    }
    await expect(enabled).toBeFocused();
    expect(await enabled.evaluate((element) => element.matches(":focus-visible"))).toBe(true);
    await expect(enabled).toHaveCSS("outline-style", "solid");
    await expect(enabled).toHaveCSS("outline-width", "2px");
    if (!native) {
      expect(await enabled.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe("none");
    }
    expect(await renderedContrast(enabled), `${id} focus contrast`).toBeGreaterThanOrEqual(4.5);
    // Row crops retain the surrounding hero and focus indicator (button-only
    // crops would silently omit an outer ring).
    await expect(row).toHaveScreenshot(`${id}-focus.png`);
    await page.keyboard.press("Tab");
    expect(await row.locator(":disabled").evaluateAll((elements) =>
      elements.some((element) => element === document.activeElement),
    )).toBe(false);
    // A disabled control must not dispatch activation, including a synthetic
    // HTMLElement.click() (which native disabled buttons suppress in all engines).
    expect(await disabled.evaluate((element: HTMLButtonElement) => {
      let clicks = 0;
      const onClick = () => { clicks++; };
      element.addEventListener("click", onClick);
      element.click();
      element.removeEventListener("click", onClick);
      return clicks;
    })).toBe(0);
  });
}

test("contrast guard rejects the original opaque-gradient failure", async ({ page }) => {
  const button = page.locator('[data-case="amber-dashboard"] button').first();
  expect(await renderedContrast(button)).toBeGreaterThanOrEqual(4.5);
  // Local mutation only: reproduce the old brown gradient covering amber.
  // This proves the guard reads rendered pixels, not the still-amber CSS color.
  await button.evaluate((element) => {
    element.style.backgroundImage = "linear-gradient(135deg,#8A5530,#6B3E2E 55%,#4A2A1F)";
  });
  await expect(button).toHaveCSS("background-color", "rgb(216, 154, 61)");
  expect(await renderedContrast(button)).toBeLessThan(4.5);
});
