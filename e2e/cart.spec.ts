import { expect, scrollToSection, test, waitForHydration } from "./fixtures";

// These tests are about the cart, not motion: reduced motion turns off the
// smooth scrolling and reveals, so nothing moves under a click.
test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });

// The cart does not need images, so pages count as ready at DOMContentLoaded.
const ready = { waitUntil: "domcontentloaded" } as const;

test.beforeEach(async ({ page }) => {
  await page.goto("/", ready);
  await page.evaluate(() => localStorage.clear());
  await page.reload(ready);
  await scrollToSection(page, "shop");
  // The cart controls live in separately hydrated parts of the page.
  await waitForHydration(page.locator('button[aria-label$="to cart"]'));
  await waitForHydration(page.getByRole("button", { name: /^Cart,/ }));
});

test("adding cans updates the badge and confirms each one", async ({
  page,
}) => {
  const cartButton = page.getByRole("button", { name: /^Cart,/ });
  await expect(cartButton).toHaveAccessibleName("Cart, empty");

  await page.getByRole("button", { name: "Add Nitro Red to cart" }).click();
  await page.getByRole("button", { name: "Add Nitro Red to cart" }).click();
  await page.getByRole("button", { name: "Add Nitro Green to cart" }).click();

  await expect(cartButton).toHaveAccessibleName("Cart, 3 items");
  await expect(page.getByRole("status")).toHaveText(
    "Nitro Green added to cart",
  );
});

test("the drawer edits quantities and keeps the cart after a reload", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Add Nitro Sky to cart" }).click();
  await page.getByRole("button", { name: "Add Nitro Sky to cart" }).click();
  const cartButton = page.getByRole("button", { name: /^Cart,/ });
  await cartButton.click();

  const drawer = page.getByRole("dialog", { name: /Your cart/ });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByText("22.00 $").first()).toBeVisible();

  await drawer.getByRole("button", { name: "One fewer Nitro Sky" }).click();
  await expect(cartButton).toHaveAccessibleName("Cart, 1 item");
  await expect(drawer.getByRole("button", { name: "Checkout" })).toBeDisabled();

  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(cartButton).toBeFocused();

  await page.reload(ready);
  await expect(
    page.getByRole("button", { name: /^Cart,/ }),
  ).toHaveAccessibleName("Cart, 1 item");
});

test("removing the last item shows the empty state", async ({ page }) => {
  await page.getByRole("button", { name: "Add Nitro Blue to cart" }).click();
  await page.getByRole("button", { name: /^Cart,/ }).click();
  const drawer = page.getByRole("dialog", { name: /Your cart/ });
  await drawer.getByRole("button", { name: "Remove Nitro Blue" }).click();
  await expect(drawer.getByText("Your cart is empty.")).toBeVisible();
});
