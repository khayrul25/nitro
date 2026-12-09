import { CanSlot } from "@/components/can/CanSlot";
import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { Wordmark } from "@/components/ui/Wordmark";

/**
 * Desktop (`lg`+): the Figma layout. The can lies across the middle letters
 * of the wordmark and the copy row sits at the bottom of the screen.
 *
 * Below `lg`: a centred, stacked composition. The can is larger and overlaps
 * the lower half of the wordmark, and the copy, buttons and socials follow
 * as one group, so tall portrait screens have no empty band in the middle.
 * The composition is also capped by the screen height, so a phone held
 * sideways still shows the whole wordmark and can on its first screen.
 */
export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="flex min-h-svh flex-col bg-spotlight pt-(--navbar-height)"
    >
      <Container className="flex flex-1 flex-col justify-center gap-10 py-10 sm:gap-14 lg:justify-normal lg:gap-0 lg:py-0">
        <div className="flex items-center lg:flex-1 lg:py-10">
          {/* The can is placed relative to the wordmark, so the two scale together. */}
          <div
            data-cursor="Scroll"
            className="relative mx-auto mb-[19%] w-full max-w-[calc((100svh-var(--navbar-height))*1.6)] lg:mb-0 lg:max-w-none">
            <h1 id="hero-title" className="sr-only">
              Nitro Energy Drink
            </h1>
            <Wordmark variant="shaded" className="h-auto w-full" />
            <CanSlot
              name="hero"
              orientation="horizontal"
              preload
              className="absolute top-[46%] left-[3.5%] w-full lg:top-[5.8%] lg:left-[19.5%] lg:w-[63.4%]"
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-6 text-center motion-safe:animate-fade-up sm:gap-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-8 lg:pb-[clamp(1.5rem,5svh,3.5rem)] lg:text-left">
          <p className="max-w-[29rem] text-sm leading-relaxed uppercase sm:text-base">
            Worem ipsum dolor sit amet, consectetur adipiscing elit. Nunc
            vulputate libero et velit interdum, ac.
          </p>
          <div className="flex flex-wrap justify-center gap-4 lg:gap-8">
            <ButtonLink href="#shop" variant="light">
              Buy Now
            </ButtonLink>
            <ButtonLink href="#about" variant="outline">
              More info
            </ButtonLink>
          </div>
          <SocialLinks className="lg:justify-self-end" />
        </div>
      </Container>
    </section>
  );
}
