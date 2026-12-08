# Nitro Energy Drink

Landing page built from the "3D Animation Energy Drink Website" Figma prototype: a hero, an about section and a product line-up, tied together by one can that travels between them as you scroll.

## Stack

- Next.js 16 (App Router) with React 19 and TypeScript (strict)
- Tailwind CSS v4
- GSAP with ScrollTrigger, through `@gsap/react`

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

## Structure

```
src/
  app/                 layout (fonts, metadata), page, global styles and theme tokens
  components/
    layout/            Navbar, MobileMenu, Container
    sections/          Hero, About, Products
    can/               ScrollStage, TravellingCan, CanSlot
    ui/                ButtonLink, SocialLinks, ProductCard, Wordmark
  hooks/               useSmoothScroll, useCanJourney, useSectionReveals
  lib/                 gsap (plugin registration), motion helpers, cn
  data/                products, navigation, socials
  types/               shared types
```

Sections are server components. Only `ScrollStage` (scrolling and animation) and `MobileMenu` run on the client.

## How the animation works

**Why GSAP and not three.js.** The can artwork is a set of flat renders with baked lighting, and four of the five cans only ever appear flat. A modelled 3D can would need a wrap-around label texture that does not exist and would not match the others; the one turn that needs depth is done with a small shader instead (see Label roll). GSAP animates only `transform` and `opacity`, which the browser composites without layout work, so it stays smooth on phones.

**Slots.** Each section contains a `CanSlot`: an ordinary element, sized and placed with responsive Tailwind classes, that marks where the can sits there. `useCanJourney` measures the slots and moves the single `TravellingCan` between them. No pixel positions live in JavaScript, so changing the layout in CSS changes the animation path, and the path is re-measured on resize.

**Scroll link.** Each leg of the journey (hero to about, about to products) has its own ScrollTrigger. The can's position follows the scroll exactly, which keeps it steady in the viewport while the page moves behind it. Its size, rotation and label roll use a smoothed, eased copy of the same progress.

**Label roll.** Between the hero and the about section the can turns once around its own axis. A small WebGL shader (`lib/canRoll.ts`, no three.js) treats the can as a cylinder. It reads each row's radius from the render's silhouette, works out which point of the surface faces each pixel at the current angle, and samples that point from the front view. The label therefore curves and foreshortens like a real can, and the baked highlight stays fixed while the label passes under it. The render only shows the front of the label, so the shader prints it twice around the can, joining the copies in the plain black body where no seam shows. The label starts and ends the turn at its true width and only widens mid-turn, so the hand-over between the still image and the turning can is invisible. Without WebGL the can simply does not turn.

**Smooth scrolling.** `useSmoothScroll` wraps the page in GSAP ScrollSmoother, so wheel and trackpad scrolling glide instead of stepping. The real scroll position still moves normally, so the scrollbar, keyboard and anchor links keep working; in-page links are routed through the smoother so they glide too. Phones and tablets keep their native momentum scrolling.

**Snapping.** On desktop with a mouse or trackpad, the page settles on the nearest section when you stop scrolling, like the prototype's three states. A short scroll is enough to move on to the next section. Snapping moves the real scroll position and lets the smoother ease there, because ScrollTrigger's built-in `snap` conflicts with ScrollSmoother. It is off on touch devices and whenever a section is taller than the screen.

**Reveals.** Elements marked `data-reveal` inside a `data-reveal-group` rise and fade in when their section enters.

**Reduced motion and no JavaScript.** Every slot also renders the can as a normal image. With `prefers-reduced-motion`, or before JavaScript loads, those images are what you see, nothing moves and scrolling is native. When the journey starts they are faded out in favour of the travelling can.

## Responsive behaviour

- **Desktop (1024px and up):** the Figma layout. Each section is sized in percentages and capped by the screen height, so it fits one screen and the page can snap between sections.
- **Below 1024px:** each section is redesigned for narrower screens rather than shrunk.
  - **Hero:** a centred composition. The can is larger and overlaps the lower half of the wordmark, with the copy, buttons and socials grouped beneath it.
  - **About:** the heading sits above the photo, with the can lying across the photo.
  - **Shop:** a "Choose your flavour" heading, the green can on its own row as the featured product, then the other four at one shared size: two per row on phones, four per row from 640px.
- **Short screens** (for example a phone held sideways): the stacked layouts are also capped by screen height, so the wordmark, headings and cans never outgrow the screen.

## Notes

- Design tokens (primary `#E0E600`, fonts, 1760px container) are in `src/app/globals.css`.
- The Gallery and Contact nav links and the social links are placeholders: the design has no sections for them.
- `sample/` holds the reference recording of the prototype and is not used by the app.
