import type { RefObject } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import {
  clamp01,
  DESKTOP_POINTER,
  easeInOut,
  lerp,
  MOTION_OK,
} from "@/lib/motion";
import type { CanSlotName } from "@/types";

/** The order in which the can visits the sections. */
const JOURNEY: readonly CanSlotName[] = ["hero", "about", "products"];

/** Full turns of the label between the hero and the about section. */
const LABEL_TURNS = 2;
/** Share of a leg over which the rolling label fades in and out. */
const LABEL_FADE = 0.04;
/** How far (as a share of the gap) a scroll must go before it snaps onward. */
const SNAP_COMMIT = 0.08;

/**
 * The section to settle on after a scroll stops: the next one in the
 * direction of travel once the scroll has gone a little way past a section,
 * so a short flick is enough to move on, like the prototype.
 */
function nearestSnapPoint(
  points: readonly number[],
  scrollY: number,
  direction: number,
): number | null {
  if (points.length < 2) return null;
  const upperIndex = points.findIndex((point) => point >= scrollY - 1);
  if (upperIndex === -1) return points[points.length - 1]!;
  if (upperIndex === 0) return points[0]!;
  const lower = points[upperIndex - 1]!;
  const upper = points[upperIndex]!;
  const travelled = (scrollY - lower) / (upper - lower);
  if (direction > 0) return travelled > SNAP_COMMIT ? upper : lower;
  return travelled < 1 - SNAP_COMMIT ? lower : upper;
}

/** Where the can sits in one section, relative to the stage. */
interface Pose {
  x: number;
  y: number;
  /** Length of the can along its own axis, in pixels. */
  length: number;
  rotation: number;
}

function readPose(slot: HTMLElement, stageRect: DOMRect): Pose {
  const rect = slot.getBoundingClientRect();
  const horizontal = slot.dataset.orientation === "horizontal";
  return {
    x: rect.left + rect.width / 2 - stageRect.left,
    y: rect.top + rect.height / 2 - stageRect.top,
    length: horizontal ? rect.width : rect.height,
    rotation: horizontal ? 90 : 0,
  };
}

/**
 * Flies the travelling can from slot to slot as the page scrolls.
 *
 * Positions are never hard-coded: every `CanSlot` is laid out by CSS and
 * measured here, so the path follows the responsive layout and is re-measured
 * whenever the layout changes.
 *
 * Each leg of the journey has its own ScrollTrigger. Position follows the
 * scroll exactly, which keeps the can steady in the viewport while the page
 * moves behind it; size, rotation and the label roll use a smoothed, eased
 * copy of the same progress.
 */
export function useCanJourney(
  stageRef: RefObject<HTMLElement | null>,
  canRef: RefObject<HTMLElement | null>,
): void {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: MOTION_OK, snap: `${MOTION_OK} and ${DESKTOP_POINTER}` },
        (context) => {
          const stage = stageRef.current;
          const can = canRef.current;
          const label = (part: string) =>
            can?.querySelector<HTMLElement>(`[data-can-label="${part}"]`);
          const labelWindow = label("window");
          const labelFront = label("front");
          const labelBack = label("back");
          if (!context.conditions?.motion) return;
          if (!stage || !can || !labelWindow || !labelFront || !labelBack) {
            return;
          }

          const slots = JOURNEY.map((name) =>
            stage.querySelector<HTMLElement>(`[data-can-slot="${name}"]`),
          );
          const sections = slots.map((slot) => slot?.closest("section"));
          if (slots.some((slot) => !slot) || sections.some((s) => !s)) return;
          const [, aboutSection, productsSection] = sections as HTMLElement[];

          let poses: Pose[] = [];
          let baseLength = 0;
          let snapPoints: number[] = [];
          // Smoothed progress of each leg, driven by the scrubbed tweens.
          const smooth = { toAbout: 0, toProducts: 0 };

          const legOptions = (trigger: HTMLElement): ScrollTrigger.Vars => ({
            trigger,
            start: "top bottom",
            end: "clamp(top top)",
            scrub: 0.25,
            onUpdate: render,
          });
          const toAbout = gsap.to(smooth, {
            toAbout: 1,
            ease: "none",
            onUpdate: render,
            scrollTrigger: legOptions(aboutSection),
          });
          const toProducts = gsap.to(smooth, {
            toProducts: 1,
            ease: "none",
            onUpdate: render,
            scrollTrigger: legOptions(productsSection),
          });

          function measure() {
            const stageRect = stage!.getBoundingClientRect();
            poses = (slots as HTMLElement[]).map((slot) =>
              readPose(slot, stageRect),
            );
            // Render the can at its largest size and only ever scale down,
            // so it is never an upscaled, blurry bitmap.
            baseLength = Math.max(...poses.map((pose) => pose.length));
            can!.style.height = `${baseLength}px`;

            const viewport = window.innerHeight;
            const fitsViewport = (sections as HTMLElement[]).every(
              (section) => section.offsetHeight <= viewport + 1,
            );
            // Snap points are document scroll positions. `offsetTop` ignores
            // transforms, so this is right even while the smoother is moving
            // the content. Only snap when every section is exactly one screen
            // tall; otherwise snapping would hide content in a taller section.
            snapPoints = fitsViewport
              ? (sections as HTMLElement[]).map(
                  (section) => stage!.offsetTop + section.offsetTop,
                )
              : [];
          }

          function render() {
            const [hero, about, products] = poses;
            if (!hero || !about || !products || baseLength === 0) return;

            const moveA = toAbout.scrollTrigger?.progress ?? 0;
            const moveB = toProducts.scrollTrigger?.progress ?? 0;
            const easeA = easeInOut(smooth.toAbout);
            const easeB = easeInOut(smooth.toProducts);

            const x = lerp(lerp(hero.x, about.x, moveA), products.x, moveB);
            const y = lerp(lerp(hero.y, about.y, moveA), products.y, moveB);
            const length = lerp(
              lerp(hero.length, about.length, easeA),
              products.length,
              easeB,
            );
            const rotation = lerp(
              lerp(hero.rotation, about.rotation, easeA),
              products.rotation,
              easeB,
            );

            can!.style.transform =
              `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) ` +
              `rotate(${rotation}deg) scale(${length / baseLength})`;

            // Label roll: the two copies sit one window-width apart and
            // slide together, so one leaves as the other arrives.
            const leg = smooth.toAbout;
            const turn = (easeA * LABEL_TURNS) % 1;
            labelWindow!.style.opacity = String(
              clamp01(Math.min(leg, 1 - leg) / LABEL_FADE),
            );
            labelFront!.style.transform = `translate3d(${-turn * 100}%, 0, 0)`;
            labelBack!.style.transform = `translate3d(${(1 - turn) * 100}%, 0, 0)`;
          }

          function update() {
            measure();
            render();
          }

          stage.dataset.journey = "on";
          update();

          // ScrollTrigger refreshes on window resize and load. The observer
          // also covers layout changes that do not resize the window, and
          // keeps the can on its slot while a resize is still in progress.
          ScrollTrigger.addEventListener("refresh", update);
          const observer = new ResizeObserver(update);
          observer.observe(stage);
          void document.fonts?.ready.then(() => ScrollTrigger.refresh());

          // Snapping: when the user stops scrolling, move the real scroll
          // position to the nearest section in the direction they were going.
          // The smoother then eases the page there like any other scroll.
          // (ScrollTrigger's own `snap` tweens the scroll position directly,
          // which fights ScrollSmoother and can leave the page frozen.)
          let direction = 1;
          const directionTracker = ScrollTrigger.create({
            trigger: stage,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
              direction = self.direction;
            },
          });
          const snapToSection = () => {
            const target = nearestSnapPoint(
              snapPoints,
              window.scrollY,
              direction,
            );
            if (target !== null && Math.abs(target - window.scrollY) > 1) {
              window.scrollTo(0, target);
            }
          };
          if (context.conditions.snap) {
            ScrollTrigger.addEventListener("scrollEnd", snapToSection);
          }

          return () => {
            ScrollTrigger.removeEventListener("refresh", update);
            ScrollTrigger.removeEventListener("scrollEnd", snapToSection);
            directionTracker.kill();
            observer.disconnect();
            delete stage.dataset.journey;
            can.style.transform = "";
            can.style.height = "";
            labelWindow.style.opacity = "";
          };
        },
      );
    },
    { scope: stageRef },
  );
}
