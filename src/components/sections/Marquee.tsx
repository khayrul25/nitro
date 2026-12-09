import { MARQUEE_PHRASES } from "@/data/contact";

/** One run of the phrases, each followed by a separator. */
function Run() {
  return (
    <div className="flex shrink-0 items-center">
      {MARQUEE_PHRASES.map((phrase) => (
        <span key={phrase} className="flex items-center">
          <span className="px-[clamp(1rem,2.2vw,2.5rem)]">{phrase}</span>
          <span className="text-[0.5em]">●</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Scrolling yellow band between the shop and the gallery.
 *
 * Two identical runs slide left by exactly one run's width and loop, so the
 * seam never shows. Pure CSS, composited, and still for reduced motion. It
 * repeats the page's own messages, so it is hidden from assistive technology.
 */
export function Marquee() {
  return (
    <div
      aria-hidden="true"
      className="-my-2 -rotate-2 bg-primary py-[clamp(0.75rem,1.6vw,1.5rem)] font-display text-[clamp(1.25rem,3.2vw,3rem)] leading-none whitespace-nowrap text-black uppercase select-none"
    >
      <div className="flex w-max animate-marquee motion-reduce:animate-none">
        <Run />
        <Run />
      </div>
    </div>
  );
}
