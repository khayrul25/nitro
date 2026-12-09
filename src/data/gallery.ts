import { HERO_CAN, PRODUCTS } from "@/data/products";
import type { ImageAsset } from "@/types";

/** Grid footprint of a gallery tile; the gallery maps each to its classes. */
export type GalleryTileLayout = "feature" | "tall" | "square";

export interface GalleryTile {
  id: string;
  title: string;
  caption: string;
  image: ImageAsset;
  layout: GalleryTileLayout;
  /** Photos fill their tile; can renders sit on a spotlight. */
  kind: "photo" | "can";
}

const rangeCans = PRODUCTS.filter((product) => !product.featured);

/*
 * The gallery only has the page's own artwork for now. The tiles are plain
 * data, so real campaign photography can replace them without touching the
 * layout.
 */
export const GALLERY_TILES: readonly GalleryTile[] = [
  {
    id: "pitch",
    title: "Made for match day",
    caption: "Ninety minutes, full intensity.",
    image: {
      src: "/images/hero.png",
      width: 1768,
      height: 1840,
      alt: "Footballer dribbling a ball on a floodlit pitch",
    },
    layout: "feature",
    kind: "photo",
  },
  {
    id: "green",
    title: "Nitro Green",
    caption: "The original charge.",
    image: HERO_CAN,
    layout: "tall",
    kind: "can",
  },
  ...rangeCans.map((product): GalleryTile => ({
    id: product.id,
    title: product.name,
    caption: product.tagline,
    image: product.image,
    layout: "square",
    kind: "can",
  })),
];
