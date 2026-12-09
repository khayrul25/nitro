import {
  expect,
  expectCanOn,
  scrollToSection,
  sectionTop,
  test,
  type SlotName,
  waitForJourney,
} from "./fixtures";

/** Section id and the can slot inside it, in journey order. */
const STOPS: ReadonlyArray<[string, SlotName]> = [
  ["home", "hero"],
  ["about", "about"],
  ["shop", "products"],
];

const VIEWPORTS = [
  { width: 390, height: 844, touch: true, name: "phone" },
  { width: 723, height: 983, touch: true, name: "tablet" },
  { width: 844, height: 390, touch: true, name: "phone landscape" },
  { width: 1920, height: 992, touch: false, name: "desktop" },
];

for (const { width, height, touch, name } of VIEWPORTS) {
  test.describe(`${name} ${width}x${height}`, () => {
    test.use({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
    });

    test("the travelling can lands exactly on every slot", async ({ page }) => {
      await page.goto("/");
      await waitForJourney(page);
      for (const [id, slot] of STOPS) {
        await scrollToSection(page, id);
        await expectCanOn(page, slot);
      }
    });
  });
}

test("the can follows its slots through window resizes", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1098 });
  await page.goto("/");
  await scrollToSection(page, "about");
  await expectCanOn(page, "about");

  await page.setViewportSize({ width: 1200, height: 800 });
  await scrollToSection(page, "about");
  await expectCanOn(page, "about");

  await page.setViewportSize({ width: 600, height: 900 });
  await scrollToSection(page, "shop");
  await expectCanOn(page, "products");

  await page.evaluate(() => window.scrollTo(0, 0));
  await expectCanOn(page, "hero");
});

test.describe("3D roll", () => {
  // A touch screen does not snap, so the page stays where the test puts it.
  test.use({
    viewport: { width: 900, height: 1000 },
    hasTouch: true,
    isMobile: true,
  });

  test("the can turns between the hero and the about section", async ({
    page,
  }) => {
    await page.goto("/");
    await waitForJourney(page);
    const roll = page.locator("canvas[data-can-roll]");
    await expect(roll).toHaveCSS("opacity", "0");

    const about = await sectionTop(page, "about");
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(about * 0.4));
    // The WebGL roll is drawn over the still can while the label turns.
    await expect(roll).toHaveCSS("opacity", "1");
    // The renderer sizes its canvas to the can (a bare canvas is 300px wide).
    const sizing = await roll.evaluate((canvas: HTMLCanvasElement) => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      return Math.abs(canvas.width - Math.round(canvas.clientWidth * ratio));
    });
    expect(sizing).toBeLessThanOrEqual(1);

    await scrollToSection(page, "about");
    await expect(roll).toHaveCSS("opacity", "0");
  });
});
