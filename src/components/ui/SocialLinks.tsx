import type { ReactNode } from "react";

import { SOCIAL_LINKS } from "@/data/socials";
import { cn } from "@/lib/cn";
import type { SocialPlatform } from "@/types";

const ICONS: Record<SocialPlatform, ReactNode> = {
  facebook: (
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9Z" />
  ),
  instagram: (
    <path d="M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm5.9-7.8a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 8.3c-.1-1.4-.4-2.7-1.4-3.7-1-1-2.300-1.400-3.700-1.400C14.400 3 9.600 3 8.100 3.100 6.700 3.200 5.400 3.500 4.400 4.500c-1 1-1.300 2.300-1.400 3.700-.1 1.500-.1 6.200 0 7.700.1 1.400.4 2.700 1.400 3.700 1 1 2.300 1.300 3.700 1.400 1.500.1 6.300.1 7.800 0 1.400-.1 2.700-.4 3.700-1.400 1-1 1.300-2.300 1.400-3.700.1-1.500.1-6.200 0-7.600Zm-1.900 9.100a3 3 0 0 1-1.700 1.700c-1.200.5-4 .4-5.400.4s-4.200.1-5.400-.4a3 3 0 0 1-1.700-1.700c-.5-1.200-.4-4-.4-5.400s-.1-4.200.4-5.400a3 3 0 0 1 1.700-1.700c1.200-.5 4-.4 5.400-.4s4.200-.1 5.400.4a3 3 0 0 1 1.700 1.700c.5 1.200.4 4 .4 5.400s.1 4.200-.4 5.400Z" />
  ),
  x: (
    <path d="M17.200 4h2.800l-6.100 7 7.100 9.400h-5.600l-4.400-5.700-5 5.700H3.200l6.500-7.500L2.900 4h5.700l3.900 5.200L17.200 4Zm-1 14.700h1.500L7.800 5.600H6.200l10 13.100Z" />
  ),
  linkedin: (
    <path d="M6.900 20H3.600V9.300h3.300V20ZM5.200 7.800a1.900 1.900 0 1 1 0-3.800 1.900 1.900 0 0 1 0 3.800ZM20.400 20h-3.300v-5.200c0-1.200 0-2.800-1.700-2.800s-2 1.300-2 2.700V20H10V9.300h3.200v1.500c.5-.9 1.600-1.700 3.200-1.700 3.400 0 4 2.200 4 5.100V20Z" />
  ),
};

interface SocialLinksProps {
  className?: string;
}

export function SocialLinks({ className }: SocialLinksProps) {
  return (
    <ul className={cn("flex items-center gap-5 xl:gap-8", className)}>
      {SOCIAL_LINKS.map(({ platform, label, href }) => (
        <li key={platform}>
          <a
            href={href}
            aria-label={label}
            className="flex size-10 items-center justify-center rounded-full border border-primary text-primary transition-colors duration-200 hover:bg-primary hover:text-black"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="size-5"
            >
              {ICONS[platform]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
