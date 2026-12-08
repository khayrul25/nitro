"use client";

import { useRef, type ReactNode } from "react";

import { TravellingCan } from "@/components/can/TravellingCan";
import { useCanJourney } from "@/hooks/useCanJourney";
import { useSectionReveals } from "@/hooks/useSectionReveals";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

/**
 * Wraps the page sections and owns everything scroll-driven: smooth
 * scrolling, the travelling can and the section reveals. Sections are passed
 * as children so they stay server components.
 *
 * Three layers, each with one job:
 * - the wrapper is ScrollSmoother's viewport (fixed elements such as the
 *   navbar must stay outside it);
 * - `<main>` is the content ScrollSmoother moves. It sets `overflow: visible`
 *   on that element, so the clipping cannot live here;
 * - the stage clips overflow, so artwork that deliberately pokes out of a
 *   section, or elements waiting below their position to be revealed, can
 *   never widen or lengthen the page.
 *
 * Sections must not create their own stacking context (no z-index or
 * transform on the `<section>`): the can sits at z-20 of the stage, and a
 * section can lift individual elements above it with a higher z-index.
 */
export function ScrollStage({ children }: { children: ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canRef = useRef<HTMLDivElement>(null);

  // Order matters: the smoother must exist before the ScrollTriggers do.
  useSmoothScroll(wrapperRef, contentRef);
  useCanJourney(stageRef, canRef);
  useSectionReveals(stageRef);

  return (
    <div ref={wrapperRef}>
      <main ref={contentRef}>
        <div ref={stageRef} className="group/stage relative overflow-clip">
          {children}
          <TravellingCan ref={canRef} />
        </div>
      </main>
    </div>
  );
}
