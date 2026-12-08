"use client";

import { useEffect, useId, useRef, useState } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { NavItem } from "@/types";

interface MobileMenuProps {
  items: readonly NavItem[];
}

/** Hamburger menu shown below the `lg` breakpoint. */
export function MobileMenu({ items }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    // Close if the viewport grows past the breakpoint while the menu is open.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      root.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="relative z-10 flex size-11 flex-col items-center justify-center gap-1.5"
      >
        <span
          className={cn(
            "h-0.5 w-6 bg-primary transition-transform duration-300",
            open && "translate-y-2 rotate-45",
          )}
        />
        <span
          className={cn(
            "h-0.5 w-6 bg-primary transition-opacity duration-300",
            open && "opacity-0",
          )}
        />
        <span
          className={cn(
            "h-0.5 w-6 bg-primary transition-transform duration-300",
            open && "-translate-y-2 -rotate-45",
          )}
        />
      </button>

      <div
        ref={panelRef}
        id={panelId}
        inert={!open}
        className={cn(
          "fixed inset-0 flex flex-col items-center justify-center gap-10 bg-ink/95 backdrop-blur-md transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <nav aria-label="Mobile">
          <ul className="flex flex-col items-center gap-7">
            {items.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={() => setOpen(false)}
                  className="font-display text-3xl uppercase transition-colors hover:text-primary"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ButtonLink href="#shop" onClick={() => setOpen(false)}>
          Buy Now
        </ButtonLink>
      </div>
    </div>
  );
}
