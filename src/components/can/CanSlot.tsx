import Image from "next/image";
import type { CSSProperties } from "react";

import { HERO_CAN, HERO_CAN_SIZES } from "@/data/products";
import { cn } from "@/lib/cn";
import type { CanOrientation, CanSlotName } from "@/types";

interface CanSlotProps {
  name: CanSlotName;
  orientation: CanOrientation;
  /** Size and position the slot with ordinary layout classes. */
  className?: string;
  /** For sizes computed from data, such as a render's measured framing. */
  style?: CSSProperties;
  /** Preload the image: set on the slot that is visible on first paint. */
  preload?: boolean;
}

/**
 * Marks where the green can sits in a section.
 *
 * The slot is laid out by CSS, so it is responsive for free. The travelling
 * can reads the slot's box and flies to it. The slot also renders the can
 * itself, which is what users see without JavaScript or with reduced motion;
 * once the journey is running that copy is faded out (it stays in the
 * accessibility tree, the travelling can is decorative).
 */
export function CanSlot({
  name,
  orientation,
  className,
  style,
  preload = false,
}: CanSlotProps) {
  const horizontal = orientation === "horizontal";

  return (
    <div
      data-can-slot={name}
      data-orientation={orientation}
      style={style}
      className={cn(
        "[container-type:size] pointer-events-none relative",
        horizontal ? "aspect-[2469/979]" : "aspect-[979/2469]",
        className,
      )}
    >
      <Image
        src={HERO_CAN.src}
        width={HERO_CAN.width}
        height={HERO_CAN.height}
        alt={HERO_CAN.alt}
        sizes={HERO_CAN_SIZES}
        preload={preload}
        loading={preload ? "eager" : "lazy"}
        className={cn(
          "absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 group-data-[journey=on]/stage:opacity-0",
          // A lying can is the upright image turned a quarter, so its width
          // and height are the slot's height and width.
          horizontal ? "h-[100cqw] w-[100cqh] rotate-90" : "size-full",
        )}
      />
    </div>
  );
}
