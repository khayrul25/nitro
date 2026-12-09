import Image from "next/image";
import type { CSSProperties } from "react";

import { CanSlot } from "@/components/can/CanSlot";
import { AddOnCanClick } from "@/components/cart/AddOnCanClick";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import type { CanImageAsset, Product, ProductSize } from "@/types";

/**
 * Width of the can body as a share of its grid cell.
 *
 * Below `lg` the featured can spans the whole row and the others share one
 * size, so the grid reads as one hero product plus a tidy range. On short
 * screens (a phone held sideways) the cans are also capped by the screen
 * height, so a single can always fits on screen with its name and price.
 * From `lg` the five sit in one row with the design's size tiers.
 */
const RANGE_CAN =
  "w-[49%] max-w-[calc((100svh-var(--navbar-height)-7rem)*0.24)] sm:w-[55%] lg:max-w-none";

const CAN_WIDTH: Record<ProductSize, string> = {
  sm: `${RANGE_CAN} lg:w-[47%]`,
  md: `${RANGE_CAN} lg:w-[55%]`,
  lg: "w-[42%] max-w-[calc((100svh-var(--navbar-height)-5.5rem)*0.31)] sm:w-[24%] lg:w-[72%] lg:max-w-none",
};

/**
 * The layout box is the can body. The full render (with its empty margin
 * and baked shadow) is stretched around it and allowed to overflow, so the
 * can itself is what gets centred over the text and seated on the floor.
 */
function bodyBoxStyle({ width, height, body }: CanImageAsset): CSSProperties {
  return { aspectRatio: `${body.width * width} / ${body.height * height}` };
}

function renderBoxStyle({ body }: CanImageAsset): CSSProperties {
  return {
    left: `${(-body.left / body.width) * 100}%`,
    top: `${(-body.top / body.height) * 100}%`,
    width: `${100 / body.width}%`,
  };
}

export function ProductCard({ product }: { product: Product }) {
  const { id, name, tagline, price, image, size, featured = false } = product;

  return (
    <li
      className={cn(
        "flex flex-col items-center text-center",
        // Below `lg` the featured can leads on a row of its own. In the
        // desktop row it sits lower than its neighbours, as in the design:
        // they are padded up instead of it being shifted down, so the row's
        // height stays honest.
        featured
          ? "order-first col-span-2 sm:col-span-4 lg:order-none lg:col-span-1"
          : "lg:pb-[1.8vw]",
      )}
    >
      <div className={cn("relative", CAN_WIDTH[size])}>
        {/* Floor shadow, centred on the base of the can. */}
        <span
          data-reveal="0"
          aria-hidden="true"
          className={cn(
            "absolute bottom-0 left-1/2 aspect-[11/2] w-[124%] -translate-x-1/2 rounded-[50%]",
            featured
              ? "bg-neutral-400 shadow-[0_0_2.5rem_0.5rem] shadow-primary/60"
              : "bg-neutral-800/80",
          )}
        />

        {featured ? (
          // The travelling can lands here, so this box must never move.
          <div className="relative" style={bodyBoxStyle(image)}>
            <CanSlot
              name="products"
              orientation="vertical"
              className="absolute"
              style={renderBoxStyle(image)}
            />
          </div>
        ) : (
          // The reveal (GSAP) and the hover lift (a CSS transition) both
          // move the can, so they live on separate elements.
          <div data-reveal="160">
            <div
              className="relative transition-transform duration-300 ease-out hover:-translate-y-2"
              style={bodyBoxStyle(image)}
            >
              <Image
                src={image.src}
                width={image.width}
                height={image.height}
                alt={image.alt}
                sizes="(min-width: 1024px) 12vw, (min-width: 640px) 16vw, 32vw"
                className="absolute h-auto max-w-none"
                style={renderBoxStyle(image)}
              />
            </div>
          </div>
        )}

        {/* Leaves room for the lower half of the floor shadow. */}
        <span aria-hidden="true" className="block pb-[11.3%]" />

        <AddOnCanClick productId={id} />
      </div>

      <div data-reveal="40" className="mt-4 lg:mt-5">
        <h3
          className={cn(
            "font-display uppercase xl:text-2xl",
            featured ? "text-xl sm:text-2xl" : "text-base sm:text-lg",
          )}
        >
          {name}
        </h3>
        <p className="text-sm text-muted xl:text-base">{tagline}</p>
        {/* The button is no taller than the price line, so adding it does
            not change the card's height (the shop must fit one screen). */}
        <div className="mt-1 flex items-center justify-center gap-2.5 xl:mt-2">
          <p
            className={cn(
              "font-semibold xl:text-2xl",
              featured ? "text-xl sm:text-2xl" : "text-base sm:text-lg",
            )}
          >
            {formatPrice(price)}
          </p>
          <AddToCartButton productId={id} productName={name} />
        </div>
      </div>
    </li>
  );
}
