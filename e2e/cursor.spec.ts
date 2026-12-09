import type { Page } from "@playwright/test";

import {
  expect,
  scrollToSection,
  test,
  waitForHydration,
  waitForJourney,
} from "./fixtures";

test.use({ viewport: { width: 1440, height: 900 } });

const cursor = (page: Page) => page.locator("[data-cursor-root]");

/** Moves the mouse to the centre of an element, in a few steps. */
async function hover(page: Page, selector: string) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`${selector} has no box`);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
    steps: 5,
  });
}

test.describe("with a mouse", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await waitForJourney(page);
  });

  test("replaces the system cursor and names what a click does", async ({
    page,
  }) => {
    await expect(page.locator("html")).toHaveAttribute(
      "data-custom-cursor",
      "",
    );
    await expect(cursor(page)).not.toHaveAttribute("data-visible");

    await hover(page, '#home [data-cursor="Scroll"]');
    await expect(cursor(page)).toHaveAttribute("data-visible", "");
    await expect(cursor(page)).toHaveAttribute("data-state", "label");
    await expect(cursor(page)).toContainText("Scroll");

    await hover(page, 'header a[href="#about"]');
    await expect(cursor(page)).toHaveAttribute("data-state", "link");
  });

  test("clicking a shop can adds it to the cart", async ({ page }) => {
    await scrollToSection(page, "shop");
    const can = page.locator('#shop [data-cursor="Add"]');
    await waitForHydration(can);
    const cartButton = page.getByRole("button", { name: /^Cart,/ });
    await waitForHydration(cartButton);
    await page.evaluate(() => localStorage.clear());

    await hover(page, '#shop li:nth-child(2) [data-cursor="Add"]');
    await expect(cursor(page)).toContainText("Add");
    await page.mouse.down();
    await page.mouse.up();
    await expect(cartButton).toHaveAccessibleName("Cart, 1 item");
  });

  test("the system cursor returns while the cart drawer is open", async ({
    page,
  }) => {
    const cartButton = page.getByRole("button", { name: /^Cart,/ });
    await waitForHydration(cartButton);
    await cartButton.click();
    await expect(page.locator("dialog[open]")).toBeVisible();
    await expect(cursor(page)).toBeHidden();
    const style = await page
      .locator("dialog[open]")
      .evaluate((dialog) => getComputedStyle(dialog).cursor);
    expect(style).toBe("auto");
  });
});

test.describe("without a mouse", () => {
  test("touch screens keep their own behaviour", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(cursor(page)).toBeHidden();
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-custom-cursor",
    );
    await context.close();
  });

  test("reduced motion keeps the system cursor", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.mouse.move(400, 400);
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-custom-cursor",
    );
  });
});
