import { expect, test } from "./fixtures";

test("the page describes itself to search engines and social apps", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Nitro Energy Drink");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /opengraph-image\.png/,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  const data = JSON.parse(jsonLd ?? "{}");
  expect(data["@type"]).toBe("ItemList");
  expect(data.itemListElement).toHaveLength(5);
});

test("robots.txt and the sitemap are served", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Sitemap:");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("<urlset");
});

test.describe("missing pages", () => {
  test.use({ allowedErrors: [/status of 404/] });

  test("get the branded 404", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: "This page ran out of energy" }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to the homepage" }).click();
    await expect(page).toHaveURL("/");
  });
});
