import { useId, type SVGProps } from "react";

import { WORDMARK_PATH, WORDMARK_VIEWBOX } from "./wordmark-path";

interface WordmarkProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /**
   * `shaded` darkens the middle letters, as in the hero where the can casts
   * a shadow across the wordmark. `flat` is the plain logo.
   */
  variant?: "flat" | "shaded";
  /** Accessible name. Omit when the wordmark is decorative. */
  title?: string;
}

/** The NITRO wordmark as inline SVG, so it stays sharp at any size. */
export function Wordmark({ variant = "flat", title, ...props }: WordmarkProps) {
  const gradientId = useId();
  const fill =
    variant === "shaded" ? `url(#${gradientId})` : "var(--color-primary)";

  return (
    <svg
      viewBox={WORDMARK_VIEWBOX}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {variant === "shaded" && (
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0.12" stopColor="var(--color-primary)" />
            <stop offset="0.36" stopColor="var(--color-primary-dim)" />
            <stop offset="0.64" stopColor="var(--color-primary-dim)" />
            <stop offset="0.86" stopColor="var(--color-primary)" />
          </linearGradient>
        </defs>
      )}
      <path d={WORDMARK_PATH} fill={fill} />
    </svg>
  );
}
