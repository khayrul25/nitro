import { CartButton } from "@/components/cart/CartButton";
import { Container } from "@/components/layout/Container";
import { HeaderShell } from "@/components/layout/HeaderShell";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { NavLinks } from "@/components/layout/NavLinks";
import { ButtonLink } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Wordmark";
import { NAV_ITEMS } from "@/data/navigation";

export function Navbar() {
  return (
    <HeaderShell>
      <Container className="relative flex h-(--navbar-height) items-center justify-between gap-6">
        <a href="#home" className="shrink-0">
          <Wordmark title="Nitro home" className="h-[1.0625rem] w-auto" />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <NavLinks items={NAV_ITEMS} variant="desktop" />
        </nav>

        {/* On desktop the cart sits beside "Buy Now" without taking layout
            space, so the links stay where the design puts them. */}
        <div className="relative flex items-center gap-1">
          <CartButton className="lg:absolute lg:right-full lg:mr-4" />
          <ButtonLink href="#shop" className="hidden lg:inline-flex">
            Buy Now
          </ButtonLink>
          <MobileMenu items={NAV_ITEMS} />
        </div>
      </Container>
    </HeaderShell>
  );
}
