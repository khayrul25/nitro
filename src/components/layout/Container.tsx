import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

/** Centres content in the design's 1760px column with fluid gutters. */
export function Container({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("container-page", className)} {...props} />;
}
