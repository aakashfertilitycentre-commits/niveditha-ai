import type { Locator } from "@playwright/test";

/**
 * Sample the actual painted button interior, not backgroundColor alone (which
 * misses opaque background-image regressions). The browser decodes its own PNG;
 * no image-processing dependency is needed. Text starts after these sample
 * points; corners, borders, shadows and glyph antialiasing are excluded.
 */
export async function renderedContrast(button: Locator): Promise<number> {
  const image = (await button.screenshot({ animations: "disabled" })).toString("base64");
  return button.evaluate(async (element, png) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(img, 0, 0);
    const backgrounds = [0.3, 0.5, 0.7].map((fraction) =>
      Array.from(context.getImageData(8, Math.floor(img.height * fraction), 1, 1).data).slice(0, 3),
    );
    const color = (css: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = css;
      context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data);
    };
    const text = color(getComputedStyle(element).color);
    // Shared hover elevation is painted above both background AND text.
    const overlay = color(getComputedStyle(element, "::after").backgroundColor);
    const alpha = overlay[3] / 255;
    const foreground = text.slice(0, 3).map((channel, i) =>
      overlay[i] * alpha + channel * (1 - alpha),
    );
    const luminance = (rgb: number[]) => rgb.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    }).reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
    return Math.min(...backgrounds.map((background) => {
      const a = luminance(foreground);
      const b = luminance(background);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    }));
  }, image);
}
