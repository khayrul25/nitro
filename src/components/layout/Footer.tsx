import { cacheLife } from "next/cache";

import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { Wordmark } from "@/components/ui/Wordmark";
import { CONTACT } from "@/data/contact";
import { NAV_ITEMS } from "@/data/navigation";

/**
 * The year only changes once a year, so it is cached rather than read on
 * every request; that keeps the page fully prerendered.
 */
async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

const HEADING = "mb-5 text-xs tracking-[0.3em] text-muted uppercase";
const LINK = "transition-colors duration-200 hover:text-primary";

export async function Footer() {
  const year = await getCurrentYear();

  return (
    <footer
      id="contact"
      aria-labelledby="contact-title"
      data-reveal-group
      className="overflow-clip border-t border-white/10 bg-spotlight pt-[clamp(4rem,8vw,8rem)]"
    >
      <Container>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8">
          <div data-reveal="40" className="col-span-2 lg:col-span-1">
            <h2
              id="contact-title"
              className="font-display text-[clamp(2rem,4.2vw,4.5rem)] leading-[0.95] text-primary uppercase"
            >
              Ready for
              <br />
              the rush?
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70 sm:text-base">
              Questions, wholesale or sponsorship: we read every message and
              reply within one working day.
            </p>
            <ButtonLink href={`mailto:${CONTACT.email}`} className="mt-8">
              Get in touch
            </ButtonLink>
          </div>

          <nav aria-label="Footer" data-reveal="40">
            <h3 className={HEADING}>Explore</h3>
            <ul className="space-y-3 text-base sm:text-lg">
              {NAV_ITEMS.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} className={LINK}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div data-reveal="40">
            <h3 className={HEADING}>Contact</h3>
            <address className="space-y-3 text-base break-words not-italic sm:text-lg">
              <p>
                <a href={`mailto:${CONTACT.email}`} className={LINK}>
                  {CONTACT.email}
                </a>
              </p>
              <p>
                <a href={CONTACT.phone.href} className={LINK}>
                  {CONTACT.phone.label}
                </a>
              </p>
              <p className="text-sm text-white/70 sm:text-base">
                {CONTACT.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
            </address>
          </div>

          <div data-reveal="40" className="col-span-2 lg:col-span-1">
            <h3 className={HEADING}>Follow</h3>
            <SocialLinks className="flex-wrap gap-4 xl:gap-4" />
          </div>
        </div>

        {/* The wordmark bleeds off the bottom edge, as a sign-off. */}
        <div
          aria-hidden="true"
          className="mt-[clamp(4rem,8vw,8rem)] -mb-[3.5%]"
        >
          <Wordmark variant="shaded" className="h-auto w-full" />
        </div>
      </Container>

      <div className="relative border-t border-white/10 bg-ink">
        <Container className="flex flex-col items-center justify-between gap-3 py-6 text-sm text-muted sm:flex-row">
          <p>© {year} Nitro Energy Drink. All rights reserved.</p>
          <a href="#home" className={LINK}>
            Back to top ↑
          </a>
        </Container>
      </div>
    </footer>
  );
}
