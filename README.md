# Nitro Energy Drink

Landing page built from the "3D Animation Energy Drink Website" Figma prototype: a hero, an about section and a product line-up, tied together by one can that travels between them as you scroll. Below the designed sections it adds a scrolling brand band, a gallery and a footer with contact details, plus a demo cart.

## Stack

- Next.js 16 (App Router) with React 19 and TypeScript (strict)
- Tailwind CSS v4
- GSAP with ScrollTrigger and ScrollSmoother, through `@gsap/react`
- A small WebGL 1 shader for the 3D can roll
- Playwright for end-to-end tests, GitHub Actions for CI

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

| Script           | What it does               |
| ---------------- | -------------------------- |
| `pnpm dev`       | Development server         |
| `pnpm build`     | Production build           |
| `pnpm start`     | Serve the production build |
| `pnpm lint`      | ESLint                     |
| `pnpm typecheck` | TypeScript, no emit        |
| `pnpm format`    | Prettier                   |
| `pnpm test:e2e`  | Build, then run Playwright |

### Environment

| Variable               | Purpose                                                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | The deployed origin, e.g. `https://nitro.example`. Used for absolute URLs in share tags, sitemap and robots. Defaults to `http://localhost:3000`. |

### Tests

`pnpm test:e2e` builds the app and runs the Playwright suite in `e2e/` against the production server. The first time, install a browser with `pnpm exec playwright install chromium`, or reuse an installed Chrome with `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e`.

The suite checks that the travelling can lands within a pixel of every slot at four screen sizes and through window resizes, that the 3D roll runs, snapping and free scrolling, the nav links and active state, the mobile menu, reduced motion, the cart, the custom cursor, the SEO files and the 404 page. Any console error fails a test.

CI (`.github/workflows/ci.yml`) runs lint, typecheck, build and the suite on every push to `main` and every pull request.

## Structure

```
src/
  app/                 layout (fonts, metadata), page, 404, sitemap, robots,
                       icons, share image, global styles and theme tokens
  components/
    layout/            Navbar, HeaderShell, NavLinks, MobileMenu, Footer, Container
    sections/          Hero, About, Products, Marquee, Gallery
    can/               ScrollStage, TravellingCan, CanSlot
    cart/              CartButton, CartDrawer, AddToCartButton, AddOnCanClick
    seo/               ProductJsonLd
    ui/                ButtonLink, SocialLinks, ProductCard, Wordmark,
                       CustomCursor
  hooks/               useSmoothScroll, useCanJourney, useSectionReveals,
                       useActiveSection, useScrolled
  lib/                 gsap (plugin registration), canRoll (WebGL), cartStore,
                       motion helpers, site config, format, cn
  data/                products, gallery, navigation, socials, contact
  types/               shared types
e2e/                   Playwright tests
```

Sections are server components. Only the scroll stage, the header pieces (active link, frosted background, mobile menu), the cart and the cursor run on the client.

## Beyond the design

- **Brand band, gallery and footer.** These follow the shop and use the page's own artwork. The gallery tiles are plain data (`src/data/gallery.ts`), so campaign photography can replace them without layout changes. The footer is the Contact target. Its copyright year is a cached read, so the page stays fully prerendered. Below the shop the page scrolls freely; snapping applies only between the three designed sections.
- **Navbar.** The link for the section on screen is highlighted (`aria-current`), and once the page scrolls a dark frosted layer fades in behind the bar so the links stay readable over any content.
- **Demo cart.** A "+" beside each price adds a can. The navbar shows a count, a toast confirms each addition (also announced to screen readers), and the drawer edits quantities. It is built on a native modal `<dialog>`, which provides the focus trap, Escape and the inert page. The cart is a small `useSyncExternalStore` store saved in `localStorage` and synced across tabs. Checkout is intentionally disabled.
- **Cursor.** With a mouse, a yellow dot follows the pointer and a ring trails it. The ring grows over links and buttons. Where an element sets `data-cursor`, the ring fills and names what a click does: "Scroll" over the hero, "Add" over each shop can (a click adds it; the "+" stays the keyboard and screen-reader control) and "Shop" over the gallery's cans. Touch screens and reduced motion keep the system cursor, and it also returns while the cart drawer is open, because a modal dialog sits above every z-index.
- **SEO and sharing.** A share image rendered from the hero, Twitter card tags, a canonical URL, `sitemap.xml`, `robots.txt`, schema.org product data and a branded 404 page.

## How the animation works

**Why GSAP and not three.js.** The can artwork is a set of flat renders with baked lighting, and four of the five cans only ever appear flat. A modelled 3D can would need a wrap-around label texture that does not exist and would not match the others; the one turn that needs depth is done with a small shader instead (see Label roll). GSAP animates only `transform` and `opacity`, which the browser composites without layout work, so it stays smooth on phones.

**Slots.** Each section contains a `CanSlot`: an ordinary element, sized and placed with responsive Tailwind classes, that marks where the can sits there. `useCanJourney` measures the slots and moves the single `TravellingCan` between them. No pixel positions live in JavaScript, so changing the layout in CSS changes the animation path, and the path is re-measured on resize.

**Scroll link.** Each leg of the journey (hero to about, about to products) has its own ScrollTrigger. The can's position follows the scroll exactly, which keeps it steady in the viewport while the page moves behind it. Its size, rotation and label roll use a smoothed, eased copy of the same progress.

**Label roll.** Between the hero and the about section the can turns once around its own axis. A small WebGL shader (`lib/canRoll.ts`, no three.js) treats the can as a cylinder. It reads each row's radius from the render's silhouette, works out which point of the surface faces each pixel at the current angle, and samples that point from the front view. The label therefore curves and foreshortens like a real can, and the baked highlight stays fixed while the label passes under it. The render only shows the front of the label, so the shader prints it twice around the can, joining the copies in the plain black body where no seam shows. The label starts and ends the turn at its true width and only widens mid-turn, so the hand-over between the still image and the turning can is invisible. Without WebGL the can simply does not turn.

**Smooth scrolling.** `useSmoothScroll` wraps the page in GSAP ScrollSmoother, so wheel and trackpad scrolling glide instead of stepping. The real scroll position still moves normally, so the scrollbar, keyboard and anchor links keep working; in-page links are routed through the smoother so they glide too. Phones and tablets keep their native momentum scrolling.

**Snapping.** On desktop with a mouse or trackpad, the page settles on the nearest section when you stop scrolling, like the prototype's three states. A short scroll is enough to move on to the next section; the direction comes from the real scroll position, so turning back mid-glide is respected. Snapping moves the real scroll position and lets the smoother ease there, because ScrollTrigger's built-in `snap` conflicts with ScrollSmoother. It is off on touch devices, whenever a section is taller than the screen, and below the shop.

**Reveals.** Elements marked `data-reveal` inside a `data-reveal-group` rise and fade in when their section enters.

**Reduced motion and no JavaScript.** Every slot also renders the can as a normal image. With `prefers-reduced-motion`, or before JavaScript loads, those images are what you see, nothing moves and scrolling is native. When the journey starts they are faded out in favour of the travelling can.

## Responsive behaviour

- **Desktop (1024px and up):** the Figma layout. Each section is sized in percentages and capped by the screen height, so it fits one screen and the page can snap between sections. The about section is the exception: as in the design, it spans the full width and its photo runs off the bottom of the screen, cropped by the section.
- **Below 1024px:** each section is redesigned for narrower screens rather than shrunk.
  - **Hero:** a centred composition. The can is larger and overlaps the lower half of the wordmark, with the copy, buttons and socials grouped beneath it.
  - **About:** the heading sits above the photo, with the can lying across the photo.
  - **Shop:** a "Choose your flavour" heading, the green can on its own row as the featured product, then the other four at one shared size: two per row on phones, four per row from 640px.
- **Short screens** (for example a phone held sideways): the stacked layouts are also capped by screen height, so the wordmark, headings and cans never outgrow the screen.

## Notes

- Design tokens (primary `#E0E600`, fonts, 1760px container) are in `src/app/globals.css`.
- The social links and the footer's contact details are placeholders.
- `sample/` holds reference recordings of the prototype. It is git-ignored and not used by the app.
