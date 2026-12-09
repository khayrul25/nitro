"use client";

import { useActiveSection } from "@/hooks/useActiveSection";
import type { NavItem } from "@/types";

const VARIANTS = {
  desktop: {
    list: "flex items-center gap-[clamp(2rem,7.5vw,9rem)]",
    link: "relative text-lg transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:text-primary aria-[current=true]:text-primary aria-[current=true]:after:scale-x-100",
  },
  mobile: {
    list: "flex flex-col items-center gap-7",
    link: "font-display text-3xl uppercase transition-colors hover:text-primary aria-[current=true]:text-primary",
  },
} as const;

interface NavLinksProps {
  items: readonly NavItem[];
  variant: keyof typeof VARIANTS;
  onNavigate?: () => void;
}

/** Section links that highlight the section currently on screen. */
export function NavLinks({ items, variant, onNavigate }: NavLinksProps) {
  const active = useActiveSection(items.map(({ href }) => href.slice(1)));
  const styles = VARIANTS[variant];

  return (
    <ul className={styles.list}>
      {items.map(({ label, href }) => (
        <li key={href}>
          <a
            href={href}
            onClick={onNavigate}
            aria-current={active === href.slice(1) ? "true" : undefined}
            className={styles.link}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
