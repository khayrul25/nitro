"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";

/** Mice and trackpads only: touch screens have no cursor to replace. */
const FINE_POINTER = `${MOTION_OK} and (pointer: fine)`;
/** Elements that make the ring grow. */
const INTERACTIVE = "a, button, [role='button'], label, summary";

type CursorState = "default" | "link" | "label";

/**
 * A yellow dot that follows the mouse exactly and a ring that trails it.
 *
 * Over links and buttons the ring grows. An element can name what a click
 * does with `data-cursor="Add"`: the ring fills and shows that word. Only
 * for fine pointers without reduced motion; everyone else keeps the system
 * cursor, which also returns while a modal dialog is open (see globals.css),
 * because a dialog sits in the top layer, above any z-index.
 */
export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(FINE_POINTER, () => {
      const root = rootRef.current;
      const ring = ringRef.current;
      const dot = dotRef.current;
      const label = labelRef.current;
      if (!root || !ring || !dot || !label) return;

      const html = document.documentElement;
      html.dataset.customCursor = "";

      const dotX = gsap.quickTo(dot, "x", { duration: 0.08, ease: "power3" });
      const dotY = gsap.quickTo(dot, "y", { duration: 0.08, ease: "power3" });
      const ringX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
      const ringY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });

      let state: CursorState = "default";
      const setState = (next: CursorState, text = "") => {
        if (label.textContent !== text) label.textContent = text;
        if (next === state) return;
        state = next;
        root.dataset.state = next;
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
          return;
        }
        if (!root.hasAttribute("data-visible")) {
          // Start where the mouse is, rather than gliding in from a corner.
          gsap.set([dot, ring], { x: event.clientX, y: event.clientY });
          root.setAttribute("data-visible", "");
        }
        dotX(event.clientX);
        dotY(event.clientY);
        ringX(event.clientX);
        ringY(event.clientY);
      };

      const onOver = (event: PointerEvent) => {
        const target = event.target instanceof Element ? event.target : null;
        const labelled = target?.closest<HTMLElement>("[data-cursor]");
        if (labelled) return setState("label", labelled.dataset.cursor);
        setState(target?.closest(INTERACTIVE) ? "link" : "default");
      };

      const onLeave = () => root.removeAttribute("data-visible");
      const onDown = () => root.setAttribute("data-pressed", "");
      const onUp = () => root.removeAttribute("data-pressed");

      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });

      return () => {
        delete html.dataset.customCursor;
        root.removeAttribute("data-visible");
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
      };
    });
  });

  return (
    <div
      ref={rootRef}
      data-cursor-root
      data-state="default"
      aria-hidden="true"
      className="group/cursor pointer-events-none fixed inset-0 z-[100] hidden opacity-0 transition-opacity duration-300 data-visible:opacity-100 pointer-fine:block"
    >
      {/* The ring: its wrapper is moved by GSAP, the circle scales by state. */}
      <div ref={ringRef} className="absolute top-0 left-0">
        <span className="absolute size-9 -translate-1/2 rounded-full border border-primary transition-[scale,background-color,border-color] duration-300 ease-out group-data-pressed/cursor:scale-90 group-data-[state=label]/cursor:scale-[2.6] group-data-[state=label]/cursor:bg-primary group-data-[state=link]/cursor:scale-[1.6] group-data-[state=link]/cursor:bg-primary/15" />
        <span
          ref={labelRef}
          className="absolute -translate-1/2 scale-50 text-[0.6875rem] font-semibold tracking-[0.15em] whitespace-nowrap text-black uppercase opacity-0 transition-[opacity,scale] duration-300 group-data-[state=label]/cursor:scale-100 group-data-[state=label]/cursor:opacity-100"
        />
      </div>
      <div ref={dotRef} className="absolute top-0 left-0">
        <span className="absolute size-1.5 -translate-1/2 rounded-full bg-primary transition-[scale] duration-200 group-data-[state=label]/cursor:scale-0 group-data-[state=link]/cursor:scale-0" />
      </div>
    </div>
  );
}
