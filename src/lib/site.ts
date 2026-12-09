/**
 * Site-wide identity. Set NEXT_PUBLIC_SITE_URL to the deployed origin so
 * share images, the sitemap and structured data use absolute URLs.
 */
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
);

export const SITE_NAME = "Nitro Energy Drink";
export const SITE_DESCRIPTION =
  "Nitro energy drink: zero sugar, high intensity, five flavours. Producing since 2002.";

/** Prices in the product data are US dollars. */
export const CURRENCY = "USD";
