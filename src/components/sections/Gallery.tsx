import Image from "next/image";

import { Container } from "@/components/layout/Container";
import {
  GALLERY_TILES,
  type GalleryTile,
  type GalleryTileLayout,
} from "@/data/gallery";
import { cn } from "@/lib/cn";

/*
 * Bento grid. Below `lg`: two columns, the photo and the green can full
 * width, the range in pairs. From `lg`: twelve columns, the photo and the
 * green can share the first two rows and the range fills the third.
 */
const LAYOUT: Record<GalleryTileLayout, string> = {
  feature: "col-span-2 aspect-[4/3] lg:col-span-7 lg:row-span-2 lg:aspect-auto",
  tall: "col-span-2 aspect-[4/3] lg:col-span-5 lg:row-span-2 lg:aspect-auto",
  square: "aspect-[3/4] lg:col-span-3 lg:aspect-auto",
};

const SIZES: Record<GalleryTileLayout, string> = {
  feature: "(min-width: 1024px) 55vw, 92vw",
  tall: "(min-width: 1024px) 18vw, 40vw",
  square: "(min-width: 1024px) 10vw, 24vw",
};

function Tile({ tile }: { tile: GalleryTile }) {
  const { title, caption, image, layout, kind } = tile;
  const photo = kind === "photo";

  return (
    // The reveal (GSAP) and the hover zoom (CSS) move different elements.
    <li data-reveal="80" className={LAYOUT[layout]}>
      <figure
        className={cn(
          "group relative size-full overflow-hidden rounded-[clamp(1rem,1.6vw,1.75rem)] ring-1 ring-white/10",
          !photo && "bg-spotlight",
        )}
      >
        {photo ? (
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            sizes={SIZES[layout]}
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <>
            {/* Soft yellow pool of light behind the can. */}
            <span
              aria-hidden="true"
              className="absolute inset-x-[20%] bottom-[18%] h-[22%] rounded-[50%] bg-primary/25 blur-3xl transition-opacity duration-500 group-hover:opacity-100 lg:opacity-60"
            />
            <Image
              src={image.src}
              width={image.width}
              height={image.height}
              alt={image.alt}
              sizes={SIZES[layout]}
              className="absolute inset-x-0 top-[5%] mx-auto h-[80%] w-auto object-contain transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:-rotate-3"
            />
            {/* The whole tile leads to the shop. */}
            <a
              href="#shop"
              data-cursor="Shop"
              aria-label={`Shop ${title}`}
              className="absolute inset-0 z-10 rounded-[inherit]"
            />
          </>
        )}

        <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/40 to-transparent p-[clamp(0.875rem,1.6vw,1.75rem)] pt-12">
          <p
            className={cn(
              "font-display leading-tight text-primary uppercase",
              layout === "square"
                ? "text-sm sm:text-lg"
                : "text-xl sm:text-2xl",
            )}
          >
            {title}
          </p>
          <p className="mt-1 text-xs text-white/70 sm:text-sm">{caption}</p>
        </figcaption>
      </figure>
    </li>
  );
}

export function Gallery() {
  return (
    <section
      id="gallery"
      aria-labelledby="gallery-title"
      data-reveal-group
      className="bg-ink pt-[clamp(6rem,12vw,11rem)] pb-[clamp(4rem,8vw,8rem)]"
    >
      <Container>
        <div className="mb-10 flex flex-col gap-5 sm:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div data-reveal="40">
            <p className="mb-3 text-sm tracking-[0.3em] text-muted uppercase">
              Gallery
            </p>
            <h2
              id="gallery-title"
              className="font-display text-[clamp(2.25rem,6vw,6rem)] leading-[0.95] text-primary uppercase"
            >
              Fuel every move
            </h2>
          </div>
          <p
            data-reveal="40"
            className="max-w-md text-sm leading-relaxed text-white/70 uppercase sm:text-base"
          >
            From the first whistle to the final set, five flavours built for
            people who never ease off.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[clamp(12rem,17vw,20rem)] lg:grid-cols-12 lg:gap-5">
          {GALLERY_TILES.map((tile) => (
            <Tile key={tile.id} tile={tile} />
          ))}
        </ul>
      </Container>
    </section>
  );
}
