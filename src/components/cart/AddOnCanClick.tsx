"use client";

import { cart } from "@/lib/cartStore";

/**
 * Makes a product's can clickable: a click adds it to the cart, and the
 * custom cursor says "Add" over it. It is a mouse shortcut only, so it is
 * hidden from the keyboard and screen readers; the "+" button beside the
 * price is the accessible control and does the same thing.
 */
export function AddOnCanClick({ productId }: { productId: string }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      data-cursor="Add"
      onClick={() => cart.add(productId)}
      className="absolute inset-0 z-10 cursor-pointer"
    />
  );
}
