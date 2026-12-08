import type { RefObject } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";

/** Distance in pixels an element rises when no `data-reveal` value is set. */
const DEFAULT_RISE = 60;

/**
 * Reveals content as its section scrolls into view.
 *
 * Mark a section (or any wrapper) with `data-reveal-group` and the elements
 * inside it with `data-reveal`. An optional number sets how far the element
 * rises, e.g. `data-reveal="140"`. Elements play in DOM order with a stagger
 * and reverse when the section leaves again.
 *
 * Do not put a `CanSlot` inside a revealed element: the slot must stay still
 * so the travelling can can measure it.
 */
export function useSectionReveals(scopeRef: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const groups = gsap.utils.toArray<HTMLElement>("[data-reveal-group]");

        groups.forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>("[data-reveal]");
          if (items.length === 0) return;

          gsap.from(items, {
            y: (_index, item: HTMLElement) =>
              Number(item.dataset.reveal) || DEFAULT_RISE,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.07,
            scrollTrigger: {
              trigger: group,
              start: "top 55%",
              toggleActions: "play none none reverse",
            },
          });
        });
      });
    },
    { scope: scopeRef },
  );
}
