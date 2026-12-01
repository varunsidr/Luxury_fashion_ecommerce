import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFile } from "node:fs/promises";

// Local fallback/guest states only; real auth, provider replies and devices have separate acceptance.
for (const width of [1440, 390, 320]) {
  for (const [name, path] of [["home", "/"], ["collection", "/women"], ["product", "/women/7"], ["bag", "/"], ["checkout", "/checkout"], ["assistant", "/"]]) {
    test(`${name} at ${width}px: keyboard, overflow, axe and lab observations`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(() => {
        const observations = { lcp: 0, cls: 0, shifts: [] as unknown[] };
        Object.assign(window, { qualityMetrics: observations });
        new PerformanceObserver(list => { for (const entry of list.getEntries()) observations.lcp = entry.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver(list => { for (const raw of list.getEntries()) {
          const entry = raw as PerformanceEntry & { hadRecentInput?: boolean; value: number; sources?: { node?: Element; previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly }[] };
          if (!entry.hadRecentInput) {
            observations.cls += entry.value;
            observations.shifts.push({ at: entry.startTime, value: entry.value, sources: entry.sources?.map(source => ({ tag: source.node?.tagName, className: source.node?.className, previous: source.previousRect, current: source.currentRect })) });
          }
        } }).observe({ type: "layout-shift", buffered: true });
      });
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      if (name === "bag") await page.getByRole("button", { name: "My Cart", exact: true }).first().click();
      if (name === "assistant") await page.getByRole("button", { name: "Open shopping assistant" }).click();
      if (name === "product") {
        const trigger = page.getByRole("button", { name: "Size Guide", exact: true });
        await trigger.focus();
        await page.keyboard.press("Enter");
        await expect(page.getByRole("dialog", { name: "Size guide", exact: true })).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      if (name === "assistant") {
        const composer = page.getByRole("textbox", { name: "Message the shopping assistant" });
        await expect(composer).toBeFocused();
        await page.keyboard.press("Shift+Tab");
        expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BUTTON");
        await page.keyboard.press("Tab");
        await expect(composer).toBeFocused();
      } else {
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("BODY");
      }
      const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const measurements = await page.evaluate(() => ({
        width: innerWidth, documentWidth: document.documentElement.scrollWidth,
        ...(window as Window & { qualityMetrics?: { lcp: number; cls: number } }).qualityMetrics,
        resources: performance.getEntriesByType("resource").map(entry => ({ type: (entry as PerformanceResourceTiming).initiatorType, bytes: (entry as PerformanceResourceTiming).transferSize })),
      }));
      const observations = JSON.stringify({ scope: "Local development, fallback catalog, guest, Chromium, reduced motion, unthrottled lab; not field CWV or WCAG certification", measurements, violations: scan.violations, incomplete: scan.incomplete.map(rule => rule.id) }, null, 2);
      await writeFile(info.outputPath("observations.json"), observations);
      await info.attach("observations.json", { body: observations, contentType: "application/json" });
      await page.screenshot({ path: info.outputPath(`${name}-${width}.png`), fullPage: true });
      expect(measurements.documentWidth).toBeLessThanOrEqual(width + 1);
      if (name === "product") expect(measurements.cls).toBeLessThanOrEqual(0.1);
      expect(scan.violations.map(rule => ({ id: rule.id, targets: rule.nodes.map(node => node.target) }))).toEqual([]);
    });
  }
}
