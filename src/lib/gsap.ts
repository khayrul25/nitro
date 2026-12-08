import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Single place where GSAP plugins are registered. Import GSAP from here
 * everywhere else so registration can never be forgotten or duplicated.
 */
gsap.registerPlugin(ScrollTrigger, ScrollSmoother, useGSAP);

// Mobile browsers resize the viewport when the address bar hides. Refreshing
// on every one of those would make scroll-linked animation stutter.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollSmoother, ScrollTrigger, useGSAP };
