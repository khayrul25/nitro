"use client";

import type { ReactNode } from "react";

import { useScrolled } from "@/hooks/useScrolled";

/**
 * The fixed page header. Once the page scrolls, a dark frosted layer fades in
 * behind it so the links stay readable over any content.
 *
 * The blur lives on a pseudo-element, not the header: `backdrop-filter` on
 * the header would make it the containing block of the full-screen mobile
 * menu inside it.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const scrolled = useScrolled();

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="fixed inset-x-0 top-0 z-50 bg-linear-to-b from-black/80 to-transparent before:pointer-events-none before:absolute before:inset-0 before:border-b before:border-white/5 before:bg-ink/75 before:opacity-0 before:backdrop-blur-md before:transition-opacity before:duration-300 data-scrolled:before:opacity-100"
    >
      {children}
    </header>
  );
}
