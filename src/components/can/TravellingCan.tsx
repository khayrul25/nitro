import Image from "next/image";
import type { CSSProperties, Ref } from "react";

import { HERO_CAN, HERO_CAN_SIZES } from "@/data/products";

/**
 * The part of the can image that carries the label, as fractions of the
 * image box. The label is rolled inside this window; everything outside it
 * (lid, base, drop shadow) stays still.
 */
const LABEL_WINDOW = { left: 0.012, top: 0.2, width: 0.74, height: 0.69 };

const windowStyle: CSSProperties = {
  left: `${LABEL_WINDOW.left * 100}%`,
  top: `${LABEL_WINDOW.top * 100}%`,
  width: `${LABEL_WINDOW.width * 100}%`,
  height: `${LABEL_WINDOW.height * 100}%`,
};

/** Places a full can image so it lines up with the one under the window. */
const labelImageStyle: CSSProperties = {
  left: `${(-LABEL_WINDOW.left / LABEL_WINDOW.width) * 100}%`,
  top: `${(-LABEL_WINDOW.top / LABEL_WINDOW.height) * 100}%`,
  width: `${100 / LABEL_WINDOW.width}%`,
  height: `${100 / LABEL_WINDOW.height}%`,
};

function CanImage({ style }: { style?: CSSProperties }) {
  return (
    <Image
      src={HERO_CAN.src}
      width={HERO_CAN.width}
      height={HERO_CAN.height}
      alt=""
      sizes={HERO_CAN_SIZES}
      loading="eager"
      draggable={false}
      style={style}
      className={style ? "absolute max-w-none" : "size-full"}
    />
  );
}

/**
 * The single can that flies between sections. It is decorative: each
 * section's `CanSlot` carries the accessible image.
 *
 * The "3D" roll is two copies of the label sliding sideways inside a clipped
 * window, wrapping around like a label on a turning cylinder. The can body
 * is black around the artwork, so the window only needs to sit inside it.
 * `useCanJourney` drives the root element and the `data-can-label` parts.
 */
export function TravellingCan({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none invisible absolute top-0 left-0 z-20 aspect-[979/2469] will-change-transform group-data-[journey=on]/stage:visible"
    >
      <CanImage />

      <div
        data-can-label="window"
        style={windowStyle}
        className="absolute overflow-hidden bg-black opacity-0"
      >
        <div
          data-can-label="front"
          className="absolute inset-0 overflow-hidden"
        >
          <CanImage style={labelImageStyle} />
        </div>
        <div data-can-label="back" className="absolute inset-0 overflow-hidden">
          <CanImage style={labelImageStyle} />
        </div>
        {/* Darkens the label towards the sides to suggest a curved surface. */}
        <div className="absolute inset-0 bg-linear-to-r from-black via-transparent via-50% to-black opacity-80" />
      </div>
    </div>
  );
}
