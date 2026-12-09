"use client";

import { useEffect, useState } from "react";

import { CartDrawer } from "@/components/cart/CartDrawer";
import { cn } from "@/lib/cn";
import { productById, useCart } from "@/lib/cartStore";

/** How long the "Added to cart" message stays on screen, in ms. */
const TOAST_MS = 2600;

interface CartButtonProps {
  className?: string;
}

/**
 * Navbar cart icon with a count badge. Opens the cart drawer and confirms
 * each addition with a short message that is also announced to screen
 * readers.
 */
export function CartButton({ className }: CartButtonProps) {
  const [open, setOpen] = useState(false);
  const { count, lastAdded } = useCart();
  // The addition whose message has timed out.
  const [dismissedAt, setDismissedAt] = useState<number | null>(null);

  useEffect(() => {
    if (!lastAdded) return;
    const timer = window.setTimeout(
      () => setDismissedAt(lastAdded.at),
      TOAST_MS,
    );
    return () => window.clearTimeout(timer);
  }, [lastAdded]);

  const toastVisible = lastAdded !== null && dismissedAt !== lastAdded.at;
  const toastProduct = lastAdded && productById(lastAdded.id);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={
          count > 0
            ? `Cart, ${count} ${count === 1 ? "item" : "items"}`
            : "Cart, empty"
        }
        aria-haspopup="dialog"
        className={cn(
          "relative flex size-11 items-center justify-center transition-colors hover:text-primary",
          className,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-6"
        >
          <path d="M5 7h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 7Z" />
          <path d="M9 10V6a3 3 0 0 1 6 0v4" />
        </svg>
        {count > 0 && (
          // Re-keyed on every change so the bump animation replays.
          <span
            key={count}
            aria-hidden="true"
            className="absolute top-1 right-0.5 flex h-5 min-w-5 animate-bump items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-black tabular-nums"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      <CartDrawer open={open} onClose={() => setOpen(false)} />

      <p
        role="status"
        className={cn(
          "pointer-events-none fixed top-[calc(var(--navbar-height)+0.75rem)] right-(--page-gutter) z-50 rounded-full bg-primary px-5 py-2.5 text-sm font-medium whitespace-nowrap text-black shadow-lg transition-all duration-300",
          toastVisible
            ? "translate-y-0 opacity-100"
            : "-translate-y-2 opacity-0",
        )}
      >
        {toastVisible && toastProduct && `${toastProduct.name} added to cart`}
      </p>
    </>
  );
}
