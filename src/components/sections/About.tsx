import Image from "next/image";

import { CanSlot } from "@/components/can/CanSlot";
import { Container } from "@/components/layout/Container";

const LINE = "inline-block lg:block";

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      data-reveal-group
      className="flex min-h-svh items-center bg-spotlight pt-[calc(var(--navbar-height)+0.5rem)] pb-8 lg:h-svh lg:items-center-safe lg:overflow-clip lg:pb-0"
    >
      <Container>
        {/*
          From `lg` up this block reproduces the Figma frame: a 1760x920
          canvas with everything placed in percentages. As in the design it
          spans the container, bleeds half a gutter to the left and may run
          past the bottom of the screen, where the section crops the photo;
          the height cap keeps the whole heading in view on short screens.
          Below `lg` it stacks.
        */}
        <div className="@container relative mx-auto max-w-[calc((100svh-var(--navbar-height))*1.1)] lg:left-[calc(var(--page-gutter)/-2)] lg:aspect-[1760/920] lg:w-[calc(100%+var(--page-gutter)/2)] lg:max-w-[calc((100svh-var(--navbar-height)-1.5rem)*2.33)]">
          {/* z-30 lifts the heading above the travelling can (z-20). */}
          <h2
            id="about-title"
            className="relative z-30 font-display text-[14cqw] leading-[0.92] text-primary uppercase lg:absolute lg:top-[11%] lg:left-[67.4%] lg:text-[10cqw]"
          >
            <span className="sr-only">Since 2002 producing</span>
            <span aria-hidden="true">
              <span data-reveal className={LINE}>
                Since
              </span>{" "}
              <span data-reveal className={LINE}>
                2002
              </span>
              <br className="lg:hidden" />
              <span data-reveal className={LINE}>
                Prod
              </span>
              <span data-reveal className={LINE}>
                ucing
              </span>
            </span>
          </h2>

          <div
            data-reveal="140"
            className="mt-6 lg:absolute lg:top-0 lg:left-0 lg:mt-0 lg:w-[50.2%]"
          >
            <Image
              src="/images/hero.png"
              width={1768}
              height={1840}
              alt="Footballer dribbling a ball on a floodlit pitch"
              sizes="(min-width: 1024px) 50vw, 92vw"
              className="h-auto w-full"
            />
          </div>

          {/* Kept outside the revealed photo so its box never moves. */}
          <CanSlot
            name="about"
            orientation="horizontal"
            className="absolute bottom-[29cqw] left-[-7%] w-[114%] lg:top-[18.8%] lg:bottom-auto lg:left-[0.6%] lg:w-[104.9%]"
          />
        </div>
      </Container>
    </section>
  );
}
