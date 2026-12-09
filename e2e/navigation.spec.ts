import { expect, scrollY, sectionTop, test } from "./fixtures";

test.describe("desktop scrolling", () => {
  test.use({ viewport: { width: 1920, height: 992 } });

  test("a short wheel scroll snaps to the next section", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(960, 500);
    const about = await sectionTop(page, "about");
    const shop = await sectionTop(page, "shop");

    await page.mouse.wheel(0, 300);
    await expect.poll(() => scrollY(page), { timeout: 6_000 }).toBe(about);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => scrollY(page), { timeout: 6_000 }).toBe(shop);
    await page.mouse.wheel(0, -300);
    await expect.poll(() => scrollY(page), { timeout: 6_000 }).toBe(about);
  });

  test("below the shop the page scrolls freely", async ({ page }) => {
    await page.goto("/");
    const shop = await sectionTop(page, "shop");
    await page.evaluate((y) => window.scrollTo(0, y), shop);
    await expect.poll(() => scrollY(page)).toBe(shop);

    await page.mouse.move(960, 500);
    await page.mouse.wheel(0, 400);
    await expect.poll(() => scrollY(page)).toBe(shop + 400);
    // Give snapping its chance to (wrongly) pull the page back.
    await page.waitForTimeout(1_500);
    expect(await scrollY(page)).toBe(shop + 400);
  });

  test("nav links glide to their section and mark it current", async ({
    page,
  }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    const header = page.locator("header");
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(header).not.toHaveAttribute("data-scrolled");

    for (const [label, id] of [
      ["About", "about"],
      ["Shop", "shop"],
      ["Gallery", "gallery"],
      ["Contact", "contact"],
    ] as const) {
      const link = nav.getByRole("link", { name: label });
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(link).toHaveAttribute("aria-current", "true");
    }
    await expect(header).toHaveAttribute("data-scrolled", "true");

    await nav.getByRole("link", { name: "Home" }).click();
    await expect.poll(() => scrollY(page)).toBe(0);
    await expect(header).not.toHaveAttribute("data-scrolled");
  });
});

test.describe("mobile menu", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  test("opens, traps focus on its links and closes with Escape", async ({
    page,
  }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.click();

    const close = page.getByRole("button", { name: "Close menu" });
    await expect(close).toHaveAttribute("aria-expanded", "true");
    const menu = page.getByRole("navigation", { name: "Mobile" });
    await expect(menu.getByRole("link", { name: "Home" })).toBeFocused();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow),
    ).toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow),
    ).toBe("");
  });

  test("a menu link closes the menu and goes to its section", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("navigation", { name: "Mobile" })
      .getByRole("link", { name: "Gallery" })
      .click();
    await expect(
      page.getByRole("button", { name: "Open menu" }),
    ).toHaveAttribute("aria-expanded", "false");
    await expect(page).toHaveURL(/#gallery$/);
    await expect(page.locator("#gallery")).toBeInViewport();
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });

  test("shows still cans, no journey and a still marquee", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-can-stage]")).not.toHaveAttribute(
      "data-journey",
    );
    await expect(page.locator('[data-can-slot="hero"] img')).toBeVisible();
    await expect(page.locator("[data-travelling-can]")).toBeHidden();
    await expect(page.locator(".animate-marquee")).toHaveCSS(
      "animation-name",
      "none",
    );
  });
});
