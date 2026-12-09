import Image from "next/image";
import type { Ref } from "react";

import { HERO_CAN, HERO_CAN_SIZES } from "@/data/products";

/**
 * The single can that flies between sections. It is decorative: each
 * section's `CanSlot` carries the accessible image.
 *
 * The image is the can at rest. While the can rolls, `useCanJourney` fades
 * in the canvas on top, where `createCanRoll` renders the same can turning
 * about its own axis. At the start and end of the roll the two are
 * identical, so the hand-over cannot be seen.
 */
export function TravellingCan({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      data-travelling-can
      aria-hidden="true"
      className="pointer-events-none invisible absolute top-0 left-0 z-20 aspect-979/2469 will-change-transform group-data-[journey=on]/stage:visible"
    >
      <Image
        src={HERO_CAN.src}
        width={HERO_CAN.width}
        height={HERO_CAN.height}
        alt=""
        sizes={HERO_CAN_SIZES}
        loading="eager"
        draggable={false}
        className="size-full"
      />
      <canvas data-can-roll className="absolute inset-0 size-full opacity-0" />
    </div>
  );
}
