import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "light" | "outline";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-primary text-black hover:bg-white",
  light: "bg-white text-black hover:bg-primary",
  outline:
    "border border-white text-white hover:border-primary hover:text-primary",
};

/** The button look, for other elements such as a Next.js `<Link>`. */
export function buttonClasses(
  variant: ButtonVariant = "primary",
  className?: string,
): string {
  return cn(
    "inline-flex h-11 min-w-36 items-center justify-center px-7 text-base font-medium whitespace-nowrap transition-colors duration-200",
    VARIANT_CLASSES[variant],
    className,
  );
}

interface ButtonLinkProps extends ComponentPropsWithoutRef<"a"> {
  variant?: ButtonVariant;
}

/** Call-to-action link styled as the design's sharp-cornered button. */
export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ButtonLinkProps) {
  return <a className={buttonClasses(variant, className)} {...props} />;
}
