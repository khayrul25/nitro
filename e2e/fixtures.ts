import {
  test as base,
  expect,
  type Locator,
  type Page,
} from "@playwright/test";

interface Fixtures {
  /** Console errors a test expects, such as the 404 of a missing page. */
  allowedErrors: RegExp[];
  consoleErrors: string[];
}

/** Every test also fails if the page logs an error or throws. */
export const test = base.extend<Fixtures>({
  allowedErrors: [[], { option: true }],
  consoleErrors: [
    async ({ page, allowedErrors }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() !== "error") return;
        const text = message.text();
        if (!allowedErrors.some((pattern) => pattern.test(text))) {
          errors.push(text);
        }
      });
      await use(errors);
      expect(errors, "errors logged by the page").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export type SlotName = "hero" | "about" | "products";

/**
 * Waits until the scroll animations are set up: the stage flags the journey
 * once ScrollSmoother and the ScrollTriggers exist. Scrolling before that
 * would race their initialisation.
 */
export async function waitForJourney(page: Page): Promise<void> {
  await expect(page.locator("[data-can-stage]")).toHaveAttribute(
    "data-journey",
    "on",
  );
}

/**
 * Waits until React has hydrated the elements, i.e. attached their event
 * handlers. The HTML arrives first, so a click before hydration is lost.
 * React stores a node's props on a `__reactProps$<id>` key once hydrated.
 */
export async function waitForHydration(locator: Locator): Promise<void> {
  await expect
    .poll(
      () =>
        locator.evaluateAll((elements) =>
          elements.every((element) =>
            Object.keys(element).some((key) => key.startsWith("__reactProps")),
          ),
        ),
      { message: "elements hydrated", timeout: 15_000 },
    )
    .toBe(true);
}

/** Document position of an element, unaffected by ScrollSmoother transforms. */
export function sectionTop(page: Page, id: string): Promise<number> {
  return page.evaluate((id) => {
    let top = 0;
    for (
      let node = document.getElementById(id) as HTMLElement | null;
      node;
      node = node.offsetParent as HTMLElement | null
    ) {
      top += node.offsetTop;
    }
    return top;
  }, id);
}

/**
 * Scrolls a section to the top of the screen and waits until it is there.
 * ScrollSmoother eases the content after the scroll position changes, so
 * clicking straight away could aim at an element that is still moving.
 */
export async function scrollToSection(page: Page, id: string): Promise<void> {
  const top = await sectionTop(page, id);
  await page.evaluate((y) => window.scrollTo(0, y), top);
  await expect
    .poll(
      () =>
        page.evaluate(
          (id) => document.getElementById(id)!.getBoundingClientRect().top,
          id,
        ),
      { message: `#${id} settled at the top of the screen`, timeout: 6_000 },
    )
    .toBeCloseTo(0, 0);
}

/** Largest gap in px between the travelling can's box and a slot's box. */
export function canOffset(page: Page, slot: SlotName): Promise<number> {
  return page.evaluate((slot) => {
    const can = document
      .querySelector("[data-travelling-can]")!
      .getBoundingClientRect();
    const target = document
      .querySelector(`[data-can-slot="${slot}"]`)!
      .getBoundingClientRect();
    return Math.max(
      Math.abs(can.left - target.left),
      Math.abs(can.top - target.top),
      Math.abs(can.width - target.width),
      Math.abs(can.height - target.height),
    );
  }, slot);
}

/** Waits until the can sits on a slot, within a pixel. */
export async function expectCanOn(page: Page, slot: SlotName): Promise<void> {
  await expect
    .poll(() => canOffset(page, slot), {
      message: `travelling can on the ${slot} slot`,
      timeout: 6_000,
    })
    .toBeLessThanOrEqual(1);
}

export const scrollY = (page: Page): Promise<number> =>
  page.evaluate(() => Math.round(window.scrollY));
