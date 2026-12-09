"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";

import { cart, useCart } from "@/lib/cartStore";
import { formatPrice } from "@/lib/format";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

const ICON_BUTTON =
  "flex size-8 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-primary hover:text-primary disabled:opacity-40 disabled:hover:border-white/20 disabled:hover:text-inherit";

/**
 * Side panel listing the cart. A native modal <dialog> provides the focus
 * trap, Escape to close, the inert page behind it and focus return; the page
 * scroll is locked while it is open, as for the mobile menu.
 */
export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { lines, count, total } = useCart();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md translate-x-full bg-ink text-white transition-[translate,display,overlay] transition-discrete duration-300 ease-out backdrop:bg-black/60 backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-300 open:translate-x-0 open:backdrop:opacity-100 motion-reduce:transition-none starting:open:translate-x-full starting:open:backdrop:opacity-0"
    >
      <div className="flex h-full flex-col border-l border-white/10">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <h2 id={titleId} className="font-display text-2xl uppercase">
            Your cart{" "}
            <span className="text-primary">{count > 0 && `(${count})`}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className={ICON_BUTTON}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              className="size-4"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
            <p className="text-white/70">Your cart is empty.</p>
            <a
              href="#shop"
              onClick={onClose}
              className="inline-flex h-11 items-center bg-primary px-7 font-medium text-black transition-colors hover:bg-white"
            >
              Browse flavours
            </a>
          </div>
        ) : (
          <ul className="flex-1 divide-y divide-white/10 overflow-y-auto overscroll-contain px-6">
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="flex items-center gap-4 py-5">
                <div className="relative h-20 w-12 shrink-0">
                  <Image
                    src={product.image.src}
                    width={product.image.width}
                    height={product.image.height}
                    alt=""
                    sizes="48px"
                    className="size-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display uppercase">{product.name}</p>
                  <p className="text-sm text-muted">
                    {formatPrice(product.price)}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => cart.setQuantity(product.id, quantity - 1)}
                      aria-label={`One fewer ${product.name}`}
                      className={ICON_BUTTON}
                    >
                      −
                    </button>
                    <span
                      aria-label={`Quantity ${quantity}`}
                      className="min-w-5 text-center tabular-nums"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => cart.add(product.id)}
                      aria-label={`One more ${product.name}`}
                      disabled={quantity >= 99}
                      className={ICON_BUTTON}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <p className="font-semibold tabular-nums">
                    {formatPrice(product.price * quantity)}
                  </p>
                  <button
                    type="button"
                    onClick={() => cart.remove(product.id)}
                    className="text-sm text-muted underline-offset-4 transition-colors hover:text-primary hover:underline"
                  >
                    Remove
                    <span className="sr-only"> {product.name}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {lines.length > 0 && (
          <div className="border-t border-white/10 px-6 py-6">
            <div className="flex items-baseline justify-between">
              <p className="text-muted">Subtotal</p>
              <p className="text-2xl font-semibold tabular-nums">
                {formatPrice(total)}
              </p>
            </div>
            <button
              type="button"
              disabled
              aria-describedby={`${titleId}-note`}
              className="mt-5 h-12 w-full bg-primary font-medium text-black opacity-60"
            >
              Checkout
            </button>
            <p
              id={`${titleId}-note`}
              className="mt-3 text-center text-xs text-muted"
            >
              Demo store: checkout is not available.
            </p>
          </div>
        )}
      </div>
    </dialog>
  );
}
