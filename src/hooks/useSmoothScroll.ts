import type { RefObject } from "react";

import { gsap, ScrollSmoother, useGSAP } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";

/** Seconds the page takes to catch up with the wheel or trackpad. */
const SMOOTHNESS = 1.1;

/**
 * Smooths wheel and trackpad scrolling for the whole page.
 *
 * The native scrollbar and keyboard scrolling keep working: ScrollSmoother
 * leaves the real scroll position alone and eases the content towards it.
 * In-page anchor links are routed through the smoother, because it positions
 * the content itself and the browser can no longer jump to a hash target.
 * Touch devices keep their native momentum scrolling, and the effect is off
 * entirely for users who prefer reduced motion.
 *
 * Call this before any hook that creates ScrollTriggers, so they are created
 * against the smoothed scroll position.
 */
export function useSmoothScroll(
  wrapperRef: RefObject<HTMLElement | null>,
  contentRef: RefObject<HTMLElement | null>,
): void {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      const wrapper = wrapperRef.current;
      const content = contentRef.current;
      if (!wrapper || !content) return;

      const smoother = ScrollSmoother.create({
        wrapper,
        content,
        smooth: SMOOTHNESS,
        smoothTouch: false,
      });

      // Move the real scroll position and let the smoother ease the content
      // to it, exactly as it does for the keyboard or the scrollbar.
      const scrollToHash = (hash: string): boolean => {
        const target =
          hash.length > 1 && document.getElementById(hash.slice(1));
        if (!target) return false;
        window.scrollTo(0, smoother.offset(target, "top top"));
        return true;
      };

      const onClick = (event: MouseEvent) => {
        // Leave modified clicks (new tab, download...) to the browser.
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
        const link = (event.target as Element | null)?.closest?.(
          'a[href^="#"]',
        );
        const hash = link?.getAttribute("href");
        if (!hash || !scrollToHash(hash)) return;
        event.preventDefault();
        history.pushState(null, "", hash);
      };

      // Honour a hash in the URL on load, and back/forward between hashes.
      const onHashChange = () => scrollToHash(location.hash);
      scrollToHash(location.hash);

      document.addEventListener("click", onClick);
      window.addEventListener("hashchange", onHashChange);
      return () => {
        document.removeEventListener("click", onClick);
        window.removeEventListener("hashchange", onHashChange);
        smoother.kill();
      };
    });
  });
}
