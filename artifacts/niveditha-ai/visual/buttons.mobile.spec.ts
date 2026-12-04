import { expect, test } from "@playwright/test";
import { mobileCases } from "./buttons.mobile.cases";
import { renderedContrast } from "./rendered-contrast";

test.beforeEach(async ({ page }, testInfo) => {
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.origin === origin && !url.pathname.startsWith("/api/")
      ? route.continue()
      : route.abort();
  });
  await page.goto("visual/buttons.mobile.html");
  await expect(page.locator("[data-case]")).toHaveCount(4);
  await page.evaluate(() => document.fonts.ready);
});

test("touch capabilities and references are independent of desktop", async ({ page, browserName }, testInfo) => {
  expect(testInfo.project.name).toBe(`${browserName}-mobile`);
  expect(testInfo.project.use.isMobile).toBe(true);
  expect(testInfo.project.use.hasTouch).toBe(true);
  expect(testInfo.snapshotPath("touch.png")).toContain(
    `/snapshots/${browserName}-mobile/${process.platform}/`,
  );
  expect(await page.evaluate(() => ({
    hover: matchMedia("(hover: hover)").matches,
    noHover: matchMedia("(hover: none)").matches,
    anyHover: matchMedia("(any-hover: hover)").matches,
    coarse: matchMedia("(pointer: coarse)").matches,
    fine: matchMedia("(pointer: fine)").matches,
    fits: document.documentElement.scrollWidth <= innerWidth,
  }))).toEqual({
    hover: false, noHover: true, anyHover: false, coarse: true,
    fine: false, fits: true,
  });
  // WebKit's Linux mobile emulation can report maxTouchPoints=0 despite real
  // touch input support. Verify trusted touch delivery, not navigator metadata.
  const target = page.getByTestId("neutral-touch-target");
  await target.evaluate((element) => {
    element.addEventListener("pointerdown", (event) => {
      const pointer = event as PointerEvent;
      element.setAttribute("data-touch-delivered", String(
        pointer.isTrusted && pointer.pointerType === "touch",
      ));
    }, { once: true });
  });
  await target.tap();
  await expect(target).toHaveAttribute("data-touch-delivered", "true");
  expect(mobileCases.map(({ id }) => id)).toEqual([
    "amber-dashboard", "cream-dashboard", "amber-luxury", "cream-luxury",
  ]);
});

for (const { id } of mobileCases) {
  test(`${id}: readable rest and repeated taps without disabled activation`, async ({ page }) => {
    const row = page.locator(`[data-case="${id}"]`);
    const enabled = row.locator("button").first();
    const disabled = row.locator("button").last();
    const background = id.startsWith("amber") ? "rgb(216, 154, 61)" : "rgb(251, 245, 238)";
    const assertReadable = async (state: string) => {
      // Tailwind hover:bg must remain gated by hover capability, even when the
      // engine leaves :hover matched after a tap. Shared elevation may remain;
      // sample its actual painted pixels rather than forcing pseudo-classes off.
      await expect(enabled).toHaveCSS("background-color", background);
      await expect(enabled).toHaveCSS("color", "rgb(74, 42, 31)");
      expect(await renderedContrast(enabled), `${id} ${state}`).toBeGreaterThanOrEqual(4.5);
    };

    await row.scrollIntoViewIfNeeded();
    await expect(enabled).toBeEnabled();
    await expect(disabled).toBeDisabled();
    await expect(enabled).toHaveAttribute("data-activations", "0");
    await expect(disabled).toHaveAttribute("data-activations", "0");
    await expect(disabled).toHaveCSS("background-color", background);
    await expect(disabled).toHaveCSS("opacity", "0.5");
    await expect(disabled).toHaveCSS("pointer-events", "none");
    await assertReadable("resting contrast");
    await expect(row).toHaveScreenshot(`${id}-rest.png`);
    const disabledRest = await disabled.screenshot();

    // Real trusted touch events: no mouse, forced click, or scripted activation.
    await enabled.evaluate((element) => {
      element.addEventListener("pointerdown", (event) => {
        const pointer = event as PointerEvent;
        element.setAttribute("data-last-pointer", pointer.pointerType);
        element.setAttribute("data-trusted-pointer", String(pointer.isTrusted));
      });
    });
    for (const count of [1, 2]) {
      await enabled.tap();
      await expect(enabled).toHaveAttribute("data-last-pointer", "touch");
      await expect(enabled).toHaveAttribute("data-trusted-pointer", "true");
      await expect(enabled).toHaveAttribute("data-activations", String(count));
      await assertReadable(`after tap ${count} contrast`);
      await expect(row).toHaveScreenshot(`${id}-tap-${count}.png`);
    }

    // Native disabled controls cannot be locator.tap() targets (it would wait
    // forever). Tap the actual screen coordinates without bypassing hit testing.
    const bounds = (await disabled.boundingBox())!;
    await page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await expect(disabled).toHaveAttribute("data-activations", "0");
    await expect(enabled).toHaveAttribute("data-activations", "2");
    expect(await disabled.screenshot()).toEqual(disabledRest);
    await expect(row).toHaveScreenshot(`${id}-disabled-tap.png`);
    // Supplement the physical-coordinate tap with native programmatic behavior.
    await disabled.evaluate((element: HTMLButtonElement) => element.click());
    await expect(disabled).toHaveAttribute("data-activations", "0");

    await page.getByTestId("neutral-touch-target").tap();
    await assertReadable("after tapping away contrast");
    await expect(enabled).toHaveAttribute("data-activations", "2");
    await row.scrollIntoViewIfNeeded();
    await expect(row).toHaveScreenshot(`${id}-tap-away.png`);
  });
}
