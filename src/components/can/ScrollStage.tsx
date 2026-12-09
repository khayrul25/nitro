"use client";

import { useRef, type ReactNode } from "react";

import { TravellingCan } from "@/components/can/TravellingCan";
import { useCanJourney } from "@/hooks/useCanJourney";
import { useSectionReveals } from "@/hooks/useSectionReveals";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

/**
 * Wraps the page and owns everything scroll-driven: smooth scrolling, the
 * travelling can and the section reveals. Sections are passed in as props so
 * they stay server components.
 *
 * - `children` are the sections the can travels through; they form the stage.
 * - `after` are ordinary sections that follow it, scrolled freely.
 * - `footer` is rendered beside `<main>`, as a page footer should be.
 *
 * Three layers, each with one job:
 * - the wrapper is ScrollSmoother's viewport (fixed elements such as the
 *   navbar must stay outside it);
 * - the content is what ScrollSmoother moves. It sets `overflow: visible`
 *   on that element, so the clipping cannot live here;
 * - the stage clips overflow, so artwork that deliberately pokes out of a
 *   section, or elements waiting below their position to be revealed, can
 *   never widen or lengthen the page. `after` and the footer clip themselves
 *   for the same reason.
 *
 * Sections must not create their own stacking context (no z-index or
 * transform on the `<section>`): the can sits at z-20 of the stage, and a
 * section can lift individual elements above it with a higher z-index.
 */
interface ScrollStageProps {
  children: ReactNode;
  after?: ReactNode;
  footer?: ReactNode;
}

export function ScrollStage({ children, after, footer }: ScrollStageProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canRef = useRef<HTMLDivElement>(null);

  // Order matters: the smoother must exist before the ScrollTriggers do.
  useSmoothScroll(wrapperRef, contentRef);
  useCanJourney(stageRef, canRef);
  useSectionReveals(contentRef);

  return (
    <div ref={wrapperRef}>
      <div ref={contentRef}>
        <main>
          <div
            ref={stageRef}
            data-can-stage
            className="group/stage relative overflow-clip"
          >
            {children}
            <TravellingCan ref={canRef} />
          </div>
          {after && <div className="overflow-clip">{after}</div>}
        </main>
        {footer}
      </div>
    </div>
  );
}
