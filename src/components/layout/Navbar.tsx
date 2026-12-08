import { Container } from "@/components/layout/Container";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { ButtonLink } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Wordmark";
import { NAV_ITEMS } from "@/data/navigation";

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-linear-to-b from-black/80 to-transparent">
      <Container className="flex h-(--navbar-height) items-center justify-between gap-6">
        <a href="#home" className="shrink-0">
          <Wordmark title="Nitro home" className="h-[1.0625rem] w-auto" />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-[clamp(2rem,7.5vw,9rem)]">
            {NAV_ITEMS.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  className="text-lg transition-colors duration-200 hover:text-primary"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <ButtonLink href="#shop" className="hidden lg:inline-flex">
          Buy Now
        </ButtonLink>

        <MobileMenu items={NAV_ITEMS} />
      </Container>
    </header>
  );
}
