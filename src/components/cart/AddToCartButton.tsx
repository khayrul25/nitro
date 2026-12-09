"use client";

import { cart } from "@/lib/cartStore";

interface AddToCartButtonProps {
  productId: string;
  productName: string;
}

/** Compact "+" button that sits on the price line of a product card. */
export function AddToCartButton({
  productId,
  productName,
}: AddToCartButtonProps) {
  return (
    <button
      type="button"
      aria-label={`Add ${productName} to cart`}
      onClick={() => cart.add(productId)}
      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary text-primary transition-colors duration-200 hover:bg-primary hover:text-black active:scale-90 xl:size-8"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        aria-hidden="true"
        className="size-4"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    </button>
  );
}
