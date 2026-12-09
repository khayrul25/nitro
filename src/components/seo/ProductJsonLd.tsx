import { PRODUCTS } from "@/data/products";
import { CURRENCY, SITE_NAME, SITE_URL } from "@/lib/site";

/** The product range as schema.org structured data, for search engines. */
export function ProductJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE_NAME} range`,
    itemListElement: PRODUCTS.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: product.name,
        description: `${product.tagline} energy drink.`,
        image: new URL(product.image.src, SITE_URL).href,
        brand: { "@type": "Brand", name: "Nitro" },
        offers: {
          "@type": "Offer",
          price: product.price.toFixed(2),
          priceCurrency: CURRENCY,
          availability: "https://schema.org/InStock",
          url: new URL("/#shop", SITE_URL).href,
        },
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      // Escaping "<" keeps the payload from ever closing the script tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
