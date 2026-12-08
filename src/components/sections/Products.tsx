import { Container } from "@/components/layout/Container";
import { ProductCard } from "@/components/ui/ProductCard";
import { PRODUCTS } from "@/data/products";

export function Products() {
  return (
    <section
      id="shop"
      aria-labelledby="shop-title"
      data-reveal-group
      className="flex min-h-svh items-center bg-spotlight pt-[calc(var(--navbar-height)+1.5rem)] pb-20 lg:pt-(--navbar-height) lg:pb-6"
    >
      <Container>
        {/* Visible on stacked layouts, where the grid needs an introduction;
            the desktop design has no heading, so it is screen-reader only there. */}
        <h2
          id="shop-title"
          data-reveal="40"
          className="mb-10 text-center font-display text-[clamp(1.75rem,min(9vw,10svh),3.75rem)] leading-none text-primary uppercase sm:mb-14 lg:sr-only"
        >
          Choose your flavour
        </h2>
        {/*
          From `lg` up the row is capped by the viewport height so every can
          and price fits one screen: the page snaps to each section, so
          anything below the fold would be cut off. The featured can is
          about 0.385x the row's width tall; 11.5rem covers its floor
          shadow, name, price and the section's padding.
        */}
        <ul className="mx-auto grid max-w-md grid-cols-2 items-end gap-x-6 gap-y-14 sm:max-w-3xl sm:grid-cols-4 sm:gap-x-4 sm:gap-y-16 lg:max-w-[calc((100svh-var(--navbar-height)-11.5rem)*2.6)] lg:grid-cols-5 lg:gap-x-2 lg:gap-y-0">
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      </Container>
    </section>
  );
}
